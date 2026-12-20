// Fans Of · paquete games/pop/paquetes/juego-5.js (construir, ADR 276): 141 archivos; la tabla de líneas va en games/pop/paquetes/juego-5.js.lineas.json
// Fans of Pop · PARTIDA: el camino por los MUNDOS (js/comun/mundos/niveles.js), nivel a nivel, y el MODO DIFÍCIL de cada mundo ya ganado.
// Entrar en un nivel, el equipo de amigos (slimes) de cada nivel, las estrellas, ganar o perder, el paso de un mundo al siguiente y el
// guardado del camino para seguir otro día. El toque y lo que hacen los amigos en el tablero (combos, premios, saltos) están en
// js/comun/partida/toque.js. Los corazones, las monedas y los cofres están en js/comun/tienda/monedero.js.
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
// --- el modo difícil: se abre al ganar al jefe (PP_P.dif[m] = niveles pasados); todo mundo abierto ofrece las tres tras el tramo ---
const ppDifAbierto = m => ppAvanceOfrece(m, 1);
// por qué nivel (desde 0) va el camino de ese mundo y modo; el avance de ese modo (avance-camino.js)
const ppVaPor = (m, dif) => ppAvanceVaPor(m, dif);
// la PESADILLA se abre al ganar su difícil entero (mundos/niveles.js, ppNivelPesadilla)
const ppPesAbierta = m => ppAvanceOfrece(m, 2);
const ppEstDe = dif => (dif === 2 ? (PP_P.estP = PP_P.estP || {}) : dif ? PP_P.estD : PP_P.est);   // el récord de estrellas de ese modo
// el mundo del camino ahora; sin partida abierta, el guardado o el primero
const ppMundoActual = () => ppMundoAbierto();   // js/comun/partida/avance-juego.js: el más alto abierto en cualquier dificultad (tarea 809)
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
  if (!ppHayCorazon()) { ppVentanaSinCorazones(); return; }
  const d = primera || !base.amigos ? base : Object.assign({}, base, { amigos: 0 });   // repitiendo, ya no hay amigos atrapados
  const titulo = ppTituloNivel(d, g, dif);
  if (PP_PRACTICA.antes(d, () => ppEntraEn(d, titulo))) return;   // si toca, una práctica guiada antes: la de combos o una de las nuevas (js/comun/practicas/practica-juego.js)
  ppEntraEn(d, titulo);
}
// entra en el tablero del nivel `d` (del camino o del duelo por un compañero escondido, coleccion/escondidos-duelo.js)
function ppEntraEn(d, titulo) {
  d = PP_DM.asaltoDe(d);   // el jefazo con el primer asalto ganado: el segundo (js/comun/nim/duelo-manias-juego.js)
  const dibujos = PP_CARGA.deMundo(d.mundo);   // la entrada de todos los caminos (mapa, JUGAR, SIGUIENTE, saltar jefe, panel DEV, escondidos): sus dibujos primero
  if (PP_CORTINILLA.salePara(d)) dibujos.push(...PP_CARGA.deFondos(ppCortFondos(d)));   // la cortinilla VS pinta el panel de perfil del rival y el tuyo: solo sus dos fondos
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
// lo que explica Lola de los combos: la explicación entera, pasados los tres primeros niveles del mundo 1 (sale al empezar un nivel:
// ppTutorialesNivel); antes, o en un duelo, la frase corta tras el primer x2
const ppComboExplica = d => !d.nim && (d.mundo > 0 || d.l > 3);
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
// el camino solo avanza si era el siguiente nivel de esa dificultad; `saltado`: era un jefe pendiente (saltar-jefe-juego.js): cuenta como nuevo, el camino ya iba por delante
function ppAvanzaCamino(d, g) {
  return ppAvanceGana(d, g);   // la pieza PP_AVANCE manda (js/comun/partida/avance-juego.js)
}
function ppSalaHecha() {
  const T = PP_P.T, d = T.d, g = d.g; play('ppSala');
  T.estrellas = ppEstrellas(T);
  if (d.evento) { ppEventoHecha(T); return; }   // un nivel del Mundo de Nieve: solo copos (js/comun/evento/evento-juego.js)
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
  if (ppVentanaJefe(d, nuevo, abre)) return;
  if (!presos.length) { ppVentanaSalaHecha(); return; }
  play('ppRescate');
  if (T.rescates) ppVentanaRescateCole(T.rescates); else ppVentanaRescate(presos);   // ya están en la colección
}
// la ventana del jefe ganado; devuelve si salió. Sale si este jefe abre un mundo (`abre`, en cualquier dificultad), o si es el jefe fácil del último
// mundo del juego (¡Pronto llegan más mundos!), o si con él toca el final de una región (solo con una victoria fácil, ppHistoriaFinal)
function ppVentanaJefe(d, nuevo, abre) {
  if (!nuevo || !d.jefe) return false;
  if (abre === null && (d.dif || !ppVentanaJefeToca(d))) return false;
  play('ppVictoria');
  ppVentanaMundoAbre(abre, d.dif);
  return true;
}
const ppVentanaJefeToca = d => d.mundo + 1 >= PP_MUNDOS.length || ppHistoriaFinal(0) !== '';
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
function ppOtraVez() { const d = PP_P.T && PP_P.T.d; ppCierra(); if (d && d.evento) ppEventoEntra(d.l); else if (d) ppEntra(d.g, d.dif); else ppEntra(); }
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

;
// Fans of Pop · EL TOQUE: lo que pasa al tocar una burbuja del nivel abierto y lo que hacen los amigos (slimes) en el tablero:
// los combos del equipo, el premio gordo de la Caja de botín, la miel de la Copita y los saltos que revientan burbujas gratis.
// Entrar en un nivel, ganarlo y el camino están en js/comun/partida/partida.js (PP_P); se carga justo después.
'use strict';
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
  if (PP_POPS_JUEGO.alReventar(r.pops.length)) ppFlota(tr('¡Estrella de maestría!'), 270, 240, '#e0a800');   // el pop puesto (js/comun/pops/pops-juego.js)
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
// tras el primer x2, lo que explica Lola de los combos (ppComboExplica, js/comun/partida/partida.js)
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

;
// Fans of Pop · LETRAS DEL DUELO (tarea #129, reporte 23 de Pepins: «en el duelo se ve todo muy pequeño»). En los duelos (jefes y
// niveles difíciles del camino, el CEO de la portada y contra gente) la cabecera, la regla y los textos que flotan (los de Lola) van
// más grandes. Aquí, las reglas sin dibujo: el tamaño y la duración de un texto que flota y cómo se parte un texto en líneas.
// Los de Lola en un duelo salen en un bocadillo blanco (tarea 805).
// El dibujo está en js/comun/dibujo/pintar.js (ppPintaFlota), js/comun/nim/nimnivel.js (ppMarcadorNim) y js/modos/duelo/duelo.js (ppPintaDuelo).
'use strict';
// alto del panel de arriba en los duelos (antes 150): cabe la regla en dos líneas
const PP_CABECERA_DUELO = 182;   // con 960 de alto el tablero empieza en 200: el panel acaba justo ahí
// En un duelo el texto va en un bocadillo blanco con letra de color (tarea 805, ADR 398: Pepins, «no da tiempo a leer o sale muy pequeñito
// en azul»), unas 10 letras por segundo: entre 3 y 7 s. `anchoDuelo`: lo que cabe de texto dentro del bocadillo; `entra`/`sale`: lo que tarda
// en aparecer y en irse, en fracción del rato
const PP_FLOTA = Object.freeze({
  normal: Object.freeze({ tam: 34, dura: 1, grande: false }),   // fuera de los duelos, como siempre
  tamDuelo: 40, letrasPorSegundo: 10, durMin: 3, durMax: 7, anchoDuelo: 400, sale: 0.15,
  bocadillo: Object.freeze({ letra: '#c43a84', borde: '#ff8cc6', fondo: '#fff', ancho: 460, radio: 22, margen: 15 }),
});
// Un texto que flota: fuera de los duelos, el de siempre (1 s); en un duelo, en bocadillo y más rato cuanto más largo sea (para
// que dé tiempo a leer los consejos de Lola)
function ppFlotaEstilo(s, enDuelo) {
  if (!enDuelo) return PP_FLOTA.normal;
  const dura = Math.min(PP_FLOTA.durMax, Math.max(PP_FLOTA.durMin, String(s).length / PP_FLOTA.letrasPorSegundo));
  return Object.freeze({ tam: PP_FLOTA.tamDuelo, dura, grande: true });
}
// La opacidad con `k` de 0 (sale) a 1 (se va): el normal se apaga desde el principio; el bocadillo se queda entero y se va al final
function ppFlotaAlfa(k, grande) {
  const f = Math.min(1, Math.max(0, k));
  return grande ? Math.min(1, (1 - f) / PP_FLOTA.sale) : 1 - f;
}
// Parte `s` en líneas de como mucho `ancho` (lo mide `mide`, que da el ancho de un trozo). Palabra a palabra; una palabra que no
// cabe sola va en su propia línea.
function ppPartirLineas(s, ancho, mide) {
  const lineas = [];
  for (const p of String(s).split(' ').filter(Boolean)) {
    const ultima = lineas.length ? lineas[lineas.length - 1] : null, junta = ultima === null ? p : ultima + ' ' + p;
    if (ultima !== null && mide(junta) <= ancho) lineas[lineas.length - 1] = junta;
    else lineas.push(p);
  }
  return lineas.length ? lineas : [''];
}

;
// Fans of Pop · HABILIDADES DE NIVELES (aplicación; tarea #142, ADR 157, nodo n3): lo que hacen en los niveles de pop-it los compañeros
// nuevos del equipo de Niveles: Imán de estrellas (estrella), Feriante (ticket), Buen comienzo (primero), Al rescate (rescate), Racha a
// salvo (racha), Limpieza (limpia) y la marca de más del Chivatazo a 5 estrellas (tarea #294); y lo común a los tres modos (el equipo
// del nivel que se juega, sus huecos en el panel y si en Pesadilla los amigos descansan). 
// cuentas están en js/comun/coleccion/habilidades.js; las 11 habilidades de siempre, en js/comun/partida/partida.js.
'use strict';
// el equipo del modo del nivel `d`
const ppHabEquipo = d => ppEquipoDe(ppModoDeNivel(d));
const ppHabSuma = (d, k) => PP_HAB.suma(ppHabEquipo(d), ppFxDe, k);
// el primero del equipo del nivel con esa habilidad (para que brille al actuar)
const ppHabQuien = (d, k) => PP_HAB.conHab(ppHabEquipo(d), ppFxDe, k)[0] || null;
// las veces que ayuda una habilidad de «una vez» en el equipo del nivel (1; 2 a las 5 estrellas)
const ppHabUsos = (d, k) => PP_HAB.usos(ppHabEquipo(d), ppFxDe, k);
// los huecos del panel «Tu equipo» en el nivel que se juega
function ppHuecosNivel() {
  const T = PP_P && PP_P.T;
  return ppCole().cas[ppModoDeNivel(T && T.d)];
}
// ¿en Pesadilla los amigos descansan? Solo si no hay equipo de Pesadilla
function ppHabDescansan() {
  return !ppEquipoDe('P').length && ppEquipoDe('N').length > 0;
}
// al entrar en un nivel: lo de Niveles aquí; lo de Pesadilla en js/comun/mundos/habilidades-pesadilla.js; lo de los duelos, al empezar el duelo
function ppHabEntraNivel(T, d) {
  if (d.tutorial) return;
  if (d.nim) return;
  if (d.lo) { ppHabEntraPesadilla(T, d); return; }
  T.iman = ppHabSuma(d, 'estrella');
  T.rescate = ppHabSuma(d, 'rescate');
  const lola = ppHabQuien(d, 'pista');   // el Chivatazo a 5 estrellas: una marca de más cuando ya no queda la del principio
  T.marcas = lola ? { id: lola, n: PP_HAB.extra(ppHabUsos(d, 'pista')) } : null;
}
// Lola explica, la primera vez, lo que hace cada escondido de la región 3 que llevas en el equipo de este nivel (Duelos o Pesadilla; PP_TUTO.r3_<habilidad>,
// js/comun/pantallas/lola.js; tarea 723). Lo llama ppTutorialesNivel (js/comun/partida/partida.js), tras la cortinilla
function ppTutorialesEquipoR3(d) {
  for (const id of ppHabEquipo(d)) if (PP_COMP.R3.includes(id) && PP_COMP.INFO[id].via.t === 'escondido') ppTutorial('r3_' + PP_COMP.INFO[id].hab);
  ppTutorialesPocas(d); ppTutorialesCompanerosR4(d);
}
// y la primera vez que llevas a un compañero de la región 4 en un nivel que tiene lo suyo: de planetas o de agujeros (PP_TUTO.r4_planeta y r4_agujero; tarea 747)
function ppTutorialesCompanerosR4(d) {
  if (d.nim || !d.esp) return;
  const hay = tipos => Array.prototype.some.call(d.esp, e => tipos.includes(e));
  for (const id of ppEquipoNivel(d)) {
    if (!PP_COMP.R4.includes(id)) continue;
    const p = ppFxDe(id).prefiere;
    if (p === 'agujero' && hay([PP_ESP.agujeroRosa, PP_ESP.agujeroMenta])) ppTutorial('r4_agujero');
    else if ((p === PP_ESP.planeta || (Array.isArray(p) && p.includes(PP_ESP.planeta))) && hay([PP_ESP.planeta])) ppTutorial('r4_planeta');
  }
}
// y la primera vez que salen las piezas contadas de un mundo (su `pocas`, tarea 730: las de los compañeros antes de su mundo; PP_TUTO.pocas_<tipo>)
function ppTutorialesPocas(d) { if (!d.nim) for (const tipo of ppPocasEn(PP_MUNDOS[d.mundo], d.esp)) ppTutorial('pocas_' + tipo); }
// después de cada toque tuyo: Buen comienzo y las marcas de más (Chivatazo en Niveles, Linterna en Pesadilla)
function ppHabTrasToque(T) {
  if (T.habP) { PP_PES_APP.trasToque(T); PP_PES_R3_APP.trasToque(T); }   // Pesadilla de la región 2: Tirita y mejor intento (js/comun/mundos/pesadilla-companeros.js); de la 3, Caliente o frío
  ppHabPrimerToque(T);
  if (T.pista !== null) return;
  if (T.habP) ppHabRemarcaLO(T); else ppHabRemarca(T);
}
// el Chivatazo a 5 estrellas: si ya no hay burbuja marcada, Lola marca otra (una vez por nivel)
function ppHabRemarca(T) {
  const m = T.marcas; if (!m || !m.n) return;
  ppPista(T); if (T.pista === null) return;
  m.n--; PP_FX.pista = 0.6; ppFxHabilidad(m.id); PP_ATAQUE_FX.luce(m.id); play('ppPista');
}
// Buen comienzo: con tu primer toque del nivel, salta y hace pop gratis en una de la solución
function ppHabPrimerToque(T) {
  if (T.habPrimero) return;
  T.habPrimero = true;
  ppHabEquipo(T.d).forEach((id, k) => { const n = ppFxDe(id).primero; if (n) ppSaltaSlime(id, k, n); });
}
// Al rescate: al quedarte sin toques, una vez por nivel, toques de más. true si los ha dado (o si el Guardar partida te ha devuelto atrás)
function ppHabRescata(T) {
  if (T.habP && PP_PES_R3_APP.alSinToques(T)) return true;   // antes, el Guardar partida de la región 3 te devuelve a lo guardado (js/comun/mundos/pesadilla-companeros-r3.js)
  const n = PP_HAB.rescate(T.rescate || 0, T.rescateUsado);
  if (!n) return false;
  T.rescateUsado = true; T.limite += n;
  const id = ppHabQuien(T.d, 'rescate'); if (id) { ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); }
  ppFlota(tr('¡Al rescate! +{n} toques', { n }), 270, 240, '#3a8ee6'); play('ppPremio');
  return true;
}
// Racha a salvo: una vez al día (dos a las 5 estrellas; en hora local), perder un nivel no rompe la racha. true si la salva (y apunta
// en SAVE el día y las veces)
function ppHabSalvaRacha() {
  const T = PP_P && PP_P.T;
  if (!T || ppModoDeNivel(T.d) !== 'N') return false;
  const r = PP_HAB.racha(ppHabUsos(T.d, 'racha'), SAVE.racha, SAVE.rachaSalva, PP_HAB.diaLocal(new Date()));
  if (!r.salva) return false;
  SAVE.rachaSalva = r.usado;
  const id = ppHabQuien(T.d, 'racha'); if (id) { ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); }
  ppFlota(tr('¡Victorias seguidas a salvo!'), 270, 275, '#ff8a2a');
  return true;
}
// el Feriante: tickets de la Feria de más al ganar con 3 estrellas
const ppHabTickets = T => PP_HAB.ticketsExtra(T.estrellas, ppHabSuma(T.d, 'ticket'));
// al ganar: la Limpieza (monedas por cada toque que sobra) y, en un nivel con duelo, la Hucha de Duelos. Se suman al premio del nivel
function ppHabAlGanar(T) {
  if (T.habP) PP_PES_APP.gana(T);
  const d = T.d, extra = ppHabSuma(d, 'dMonedas') + (T.nim ? 0 : PP_HAB.limpia(T.limite, T.toques, ppHabSuma(d, 'limpia')));
  if (!extra) return;
  SAVE.monedas += extra; T.premio.monedas += extra; ppGuarda();
}

;
// Fans of Pop · HABILIDADES DE PESADILLA (aplicación; tarea #142, ADR 157, nodo n4): el equipo de Pesadilla ayuda UNA vez por nivel
// (Linterna, Marcha atrás y Volteo, dos a las 5 estrellas: tarea #294).
// Al empezar: Calma (pCalma, toques de margen), Toque fantasma (pGratis, el primer toque no cuenta) y Linterna (pPista, marca una de la
// solución). Con botón en la barra de ayudas (#pp-ayudas, con la miniatura del compañero; desaparece al usarlo): Marcha atrás (pDeshaz,
// deshace tu último toque: se guarda una foto del tablero antes de cada toque) y Volteo (pVolteo, das la vuelta a una sola burbuja).
// (js/comun/mundos/habilidades-niveles.js decide cuándo se llama). Las cuentas, en js/comun/coleccion/habilidades.js.
'use strict';
// al entrar en un nivel de Pesadilla: T.habP = { usados: { id: veces que ya ha ayudado }, foto } y las ayudas que actúan solas
function ppHabEntraPesadilla(T, d) {
  T.habP = { usados: {}, foto: null };
  let y = 275;
  for (const id of ppHabEquipo(d)) {
    const fx = ppFxDe(id), txt = ppHabAlEmpezarLO(T, fx);
    if (!txt) continue;
    T.habP.usados[id] = 1; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id);   // luce: su ataque hacia lo que toca, solo se ve (js/comun/ataques/ataques-fx.js)
    ppFlota(txt, 270, y, '#3a8ee6'); y += 35;
  }
}
// lo que hace uno al empezar (y el texto que sale), o null si el suyo es de botón (o no es de Pesadilla)
function ppHabAlEmpezarLO(T, fx) {
  if (fx.pCalma) { T.limite += fx.pCalma; return tr('+{n} toques extra', { n: fx.pCalma }); }
  if (fx.pGratis) { T.gratis += fx.pGratis; return tr('Tu primer toque no cuenta'); }
  if (fx.pPista) { ppPista(T); return T.pista === null ? null : tr('Te marca una burbuja buena'); }
  const r2 = PP_PES_APP.alEmpezar(T, fx);   // los de la región 2: Bola de cristal, Descarte, Tirita, Repetición y Vista previa (js/comun/mundos/pesadilla-companeros.js)
  return r2 === null ? PP_PES_R3_APP.alEmpezar(T, fx) : r2;   // y los de la región 3: Arranque, Filas en verde y Caliente o frío (js/comun/mundos/pesadilla-companeros-r3.js)
}
// las de «una vez» de Pesadilla, cuya cifra son sus veces por nivel (js/comun/coleccion/coleccion.js); ¿le queda alguna a este compañero?
const PP_HAB_USOS_LO = Object.freeze(['pPista', 'pDeshaz', 'pVolteo', 'pFoto', 'pGuarda']);
const ppHabLeQueda = (T, id) => !!T.habP && PP_HAB.queda(PP_HAB.usosDe(ppFxDe(id), PP_HAB_USOS_LO), T.habP.usados[id]);
// ¿queda alguien en el equipo con esta habilidad sin usar?
const ppHabPorUsar = (T, k) => !!T.habP && ppHabEquipo(T.d).some(id => ppFxDe(id)[k] && ppHabLeQueda(T, id));
// la Linterna a 5 estrellas: si ya no hay burbuja marcada, marca otra (lo llama ppHabTrasToque, js/comun/mundos/habilidades-niveles.js)
function ppHabRemarcaLO(T) {
  const id = ppHabEquipo(T.d).find(c => ppFxDe(c).pPista && ppHabLeQueda(T, c)); if (!id) return;
  ppPista(T); if (T.pista === null) return;
  T.habP.usados[id]++; PP_FX.pista = 0.6; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPista');
}
// antes de cada toque del jugador: la foto para Marcha atrás y, si se está eligiendo burbuja para el Volteo, voltearla.
// Con el martillo o la bomba no hay foto (Marcha atrás no deshace una ayuda pagada). true si el toque ya se ha usado aquí
function ppHabAntesDeToque(T, i) {
  if (!T.habP) return false;
  if (ppHabPorUsar(T, 'pDeshaz')) T.habP.foto = PP_AYUDA.modo && !T.habModo ? null : Object.freeze({ ...PP_HAB.foto(T), ...PP_PES_APP.foto(T), ...PP_PES_R3_APP.foto(T) });   // + lo de la Tirita, la Repetición, el Arranque y el Caliente o frío
  if (!T.habModo) { PP_PES_APP.antes(T, i); PP_PES_R3_APP.antes(T, i); return false; }   // la foto de la Tirita (js/comun/mundos/pesadilla-companeros.js); el Arranque y el Caliente o frío (región 3)
  ppHabVoltea(T, i);
  return true;
}
/* ---------- los botones de la barra de ayudas ---------- */
const PP_HAB_BOTON = Object.freeze({ pDeshaz: id => ppHabDeshazLO(id), pVolteo: id => ppHabEligeVolteo(id), pFoto: id => PP_PES_R3_APP.fotoSol(id), pGuarda: id => PP_PES_R3_APP.guarda(id) });   // y los de la región 3
// uno por compañero con botón que aún no ha ayudado en este nivel (lo llama ppBarraAyudas, js/comun/tienda/potenciadores.js)
function ppHabBotones(barra, T) {
  if (!T.habP || T.nim) return;
  for (const id of ppHabEquipo(T.d)) {
    const k = Object.keys(PP_HAB_BOTON).find(c => ppFxDe(id)[c]);
    if (!k || !ppHabLeQueda(T, id)) continue;
    const bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'pp-ayuda' + (T.habModo === id || (k === 'pGuarda' && PP_PES_R3_APP.guardada(T)) ? ' pp-activa' : '');   // con partida guardada, encendido
    bt.appendChild(ppMiniatura('sl-' + id, 52));
    const nombre = tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
    bt.insertAdjacentHTML('beforeend', `<b>${tr('GRATIS')}</b><i>${nombre}</i>`);   // con su nombre debajo, como las ayudas (tarea #269)
    bt.setAttribute('aria-label', nombre);
    bt.onclick = () => { play('select'); PP_HAB_BOTON[k](id); };
    barra.appendChild(bt);
  }
}
// ¿se puede usar ahora una ayuda de botón? (no con el nivel acabado, parado sin toques o con la cortinilla)
const ppHabLibre = T => !!T && !T.hecho && !T.parado && !ppCortActiva();
// Marcha atrás: el tablero vuelve a la foto de antes de tu último toque
function ppHabDeshazLO(id) {
  const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
  const r = PP_HAB.vuelve(T.habP.foto);
  if (!r.ok) { ppFlota(tr('Aún no hay nada que deshacer'), 270, 240, '#ff6ec7'); return; }
  Object.assign(T, r.tablero, { habModo: null }); PP_PES_APP.deshace(T, T.habP.foto); PP_PES_R3_APP.deshace(T, T.habP.foto);   // el toque deshecho sale también del mejor intento y la Tirita vuelve a como estaba
  T.habP.usados[id] = (T.habP.usados[id] || 0) + 1; T.habP.foto = null;
  PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };
  ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Deshecho!'), 270, 240, '#4fc964'); play('ppCura');
  ppBarraAyudas();
}
// Volteo: el botón pone a elegir burbuja (otra pulsación, lo cancela); el siguiente toque la voltea
function ppHabEligeVolteo(id) {
  const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
  T.habModo = T.habModo === id ? null : id; PP_AYUDA.modo = null;
  if (T.habModo) ppFlota(tr('Toca la burbuja a la que quieras dar la vuelta'), 270, 240, '#ff8a2a');
  ppBarraAyudas();
}
function ppHabVoltea(T, i) {
  const id = T.habModo, r = PP_HAB.voltea(T.up, T.mask, i, up => ppResuelveLO(T.n, T.mask, up, T.reg));
  if (!r.ok) { if (r.error === 'sin_solucion') ppFlota(tr('Esa no: así no se podría ganar'), 270, 240, '#ff6ec7'); return; }
  T.habModo = null; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1;
  T.up = r.up; T.sol = r.sol; if (!r.sube) T.pops++;
  T.hecho = ppResuelto(T);
  if (T.pista !== null && !T.sol.has(T.pista)) T.pista = null;
  const res = { pops: r.sube ? [] : [i], grietas: [], subes: r.sube ? [i] : [], castigo: 0, hecho: T.hecho, golpes: r.sube ? 0 : 1 };
  ppMarcaDentro(true); ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, 'tablero', i); ppFxToque(T, i, res); play('ppPremio');
  ppTrasToque(T, i, res);
  ppBarraAyudas();
}

;
// Fans of Pop · COMPAÑEROS DE PESADILLA DE LA REGIÓN 2 (aplicación; tarea 152, nodo B3c): lo que hacen en el nivel de Pesadilla (Lights Out)
// la Suricata Vidente (pBola: ves cuántos toques faltan como mínimo), la Suricata del Mal de Ojo (pDescarte: 3 burbujas tachadas que no hay que
// tocar), el Botiquinete (pTirita: +1 toque por cada fila que hundes), el Relojito Eterno (pRepite: al reintentar, tu mejor intento) y la parte
// de estado del Satelitín (pVista; el dedo, en js/comun/mundos/pesadilla-vista.js). Las cuentas, en js/comun/coleccion/habilidades-pesadilla.js;
// el dibujo, en js/comun/mundos/pesadilla-pinta.js. Todo vive en T.habP.r2 (se crea al empezar el nivel solo si alguno está en el equipo de
// Pesadilla) y los ganchos son tres líneas: al empezar (ppHabAlEmpezarLO), tras cada toque (ppHabTrasToque) y al ganar (ppHabAlGanar).
'use strict';
const PP_PES_APP = (() => {
  // el estado de estas habilidades en el nivel: núcleo del tablero (una vez), último análisis y su firma, marcas del Descarte, filas con Tirita ya
  // cobrada, el toque en curso ({ i, antes }) y los toques del mejor intento
  function estado(T) {
    return T.habP.r2 || (T.habP.r2 = { base: null, ana: null, firma: '', marcas: [], filas: new Set(), ultimo: null, repite: [] });
  }
  // lo que hay en el tablero ahora, con la cuenta cacheada mientras no cambie (la firma es el tablero): se pide al pintar, sin coste si nada cambió
  function analisis(T) {
    const E = estado(T), firma = T.up.join('');
    if (E.ana && E.firma === firma) return E.ana;
    if (!E.base) E.base = PP_PES.nucleo(T.n, T.mask, (n, m, i) => ppAfectaLO(T.reg, n, m, i));
    E.ana = PP_PES.analiza(T.n, [...T.sol], E.base); E.firma = firma;
    if (E.marcas.length) E.marcas = PP_PES.vigentes(E.marcas, PP_PES.descartables(T.n, T.mask, T.up, [...T.sol], E.base, E.ana, T.up.length));   // una marca que ya no vale se cae
    return E.ana;
  }
  // ¿hay en el equipo de Pesadilla de este nivel alguien con esa habilidad? (su id, o null)
  const quien = (T, k) => (T && T.habP && T.habP.r2 ? ppHabQuien(T.d, k) : null);
  /* ---------- al empezar el nivel ---------- */
  // Descarte: tacha las burbujas (tantas como diga su cifra) que no están en NINGUNA solución mínima; si el núcleo es demasiado grande para mirarlas
  // todas, solo las que no están en ninguna solución. Nunca una que otra solución pueda necesitar
  function descarta(T, fx) {
    const E = estado(T), a = analisis(T);
    E.marcas = PP_PES.descartables(T.n, T.mask, T.up, [...T.sol], E.base, a, fx.pDescarte);
    return E.marcas.length ? tr('Te tacha burbujas que no hay que tocar') : null;
  }
  // Repetición: el intento anterior de ESTE nivel se cierra (si fue mejor, pasa a ser tu mejor intento) y empieza el nuevo. Vive en PP_P.repite
  // (la partida en marcha); otro nivel, o salir al título, lo borra
  function repite(T) {
    const E = estado(T), g = T.d.g;
    let R = PP_P.repite;
    if (R && R.g === g) R.mejor = PP_PES.mejorIntento(R.mejor, R.ahora); else PP_P.repite = R = { g, mejor: null, ahora: null };
    R.ahora = { celdas: [], quedan: PP_PES.quedan(T.up, T.mask) };
    E.repite = R.mejor ? PP_PES.netas(R.mejor.celdas) : [];
    return E.repite.length ? tr('Tu mejor intento, marcado') : tr('Si reintentas, verás tu mejor intento');
  }
  // el letrero que sale al empezar de cada una (y lo que hace entonces)
  const EMPIEZA = Object.freeze({
    pBola: T => { estado(T); return tr('Ves cuántos toques faltan'); },
    pDescarte: (T, fx) => descarta(T, fx),
    pTirita: T => { estado(T); return tr('Cada fila que hundas del todo: +1 toque'); },
    pRepite: T => repite(T),
    pVista: T => { estado(T); return tr('Mantén una burbuja pulsada para ver qué cambia'); },
  });
  // lo llama ppHabAlEmpezarLO (js/comun/mundos/habilidades-pesadilla.js): el texto, o null si este compañero no es de estos
  function alEmpezar(T, fx) {
    const k = Object.keys(EMPIEZA).find(c => fx[c]);
    return k ? EMPIEZA[k](T, fx) : null;
  }
  /* ---------- en cada toque ---------- */
  // antes de un toque normal (no martillo ni bomba): la foto de las burbujas para la Tirita. Lo llama ppHabAntesDeToque
  function antes(T, i) {
    const E = T.habP.r2; if (!E) return;
    E.ultimo = PP_AYUDA.modo || !T.mask[i] ? null : { i, antes: Uint8Array.from(T.up) };
  }
  // Tirita: +1 toque por cada fila que este toque hunde del todo y que aún no había cobrado
  function tirita(T, u) {
    const id = quien(T, 'pTirita'); if (!id) return;
    const E = T.habP.r2, filas = PP_PES.filasHundidas(T.n, T.mask, u.antes, T.up).filter(y => !E.filas.has(y));
    if (!filas.length) return;
    filas.forEach(y => E.filas.add(y)); T.limite += filas.length;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPremio');
    ppFlota(filas.length === 1 ? tr('¡Fila hundida! +1 toque') : tr('¡Filas hundidas! +{n} toques', { n: filas.length }), 270, 275, '#3a8ee6');
  }
  // Repetición: apunta el toque en el intento que corre
  function anota(T, i) {
    const R = PP_P && PP_P.repite;
    if (!R || R.g !== T.d.g || !R.ahora || !quien(T, 'pRepite')) return;
    R.ahora.celdas.push(i); R.ahora.quedan = PP_PES.quedan(T.up, T.mask);
  }
  // después de cada toque tuyo (lo llama ppHabTrasToque, antes de mirar si te quedas sin toques: una Tirita te puede salvar)
  function trasToque(T) {
    const E = T.habP.r2, u = E && E.ultimo; if (!u) return;
    E.ultimo = null;
    tirita(T, u); anota(T, u.i);
  }
  // lo que la foto de Marcha atrás guarda de estas habilidades (se mezcla con PP_HAB.foto, js/comun/mundos/habilidades-pesadilla.js): el límite de toques,
  // las filas con Tirita ya cobrada y cuántos toques lleva el intento de la Repetición; {} si no hay nada de esto en el nivel
  function foto(T) {
    const E = T.habP.r2; if (!E) return {};
    const R = PP_P && PP_P.repite, vale = R && R.g === T.d.g && R.ahora;
    return { limite: T.limite, filas: [...E.filas], celdas: vale ? R.ahora.celdas.length : null };
  }
  // Marcha atrás deshace tu último toque (lo llama ppHabDeshazLO, con la foto `f`): sale también del intento (se recorta a los toques que había),
  // y la Tirita devuelve su +1 de límite y sus filas ya cobradas
  function deshace(T, f) {
    const E = T.habP.r2, R = PP_P && PP_P.repite;
    if (E && f && f.filas) { T.limite = f.limite; E.filas = new Set(f.filas); E.ultimo = null; }
    if (!R || R.g !== T.d.g || !R.ahora || !f || f.celdas === null || f.celdas === undefined) return;
    R.ahora.celdas.length = Math.min(R.ahora.celdas.length, f.celdas); R.ahora.quedan = PP_PES.quedan(T.up, T.mask);
  }
  // al ganar el nivel ya no hay intento que enseñar (lo llama ppHabAlGanar)
  function gana(T) { if (PP_P && PP_P.repite && PP_P.repite.g === T.d.g) PP_P.repite = null; }
  return Object.freeze({ analisis, quien, alEmpezar, antes, foto, deshace, trasToque, gana });
})();

;
// Fans of Pop · COMPAÑEROS DE PESADILLA DE LA REGIÓN 3 (aplicación; tarea 723): lo que hacen en el nivel de Pesadilla (Lights Out) los cinco escondidos de noche
// del Mundo Píxel. Al empezar: Arranque (pArranque: los toques de la primera fila que son de la solución no gastan toque), Filas en verde (pVerde) y Caliente o
// frío (pCalor: tras cada toque su barrita sube si te acercaste y baja si no). Con botón en la barra de ayudas: Foto de la solución (pFoto: la solución mínima,
// 2 segundos) y Guardar partida (pGuarda: la primera pulsación guarda el tablero y la segunda vuelve a él). Las cuentas, en js/comun/coleccion/habilidades-pesadilla-r3.js;
// el dibujo, en js/comun/mundos/pesadilla-pinta-r3.js. Su estado vive en T.habP.r3 y los ganchos son los de la región 2 (js/comun/mundos/habilidades-pesadilla.js).
'use strict';
const PP_PES_R3_APP = (() => {
  const FOTO_SEG = 2;
  // el estado: casillas del Arranque aún gratis, la barrita y el mínimo antes del toque, la partida guardada y la Foto (pedida y hasta cuándo se ve)
  // (y su propia cuenta del tablero: la de la región 2 se usa solo si ya existe, para no encender sus ganchos sin un compañero suyo en el equipo)
  const estado = T => T.habP.r3 || (T.habP.r3 = { arranque: new Set(), calor: PP_PES_R3.CALOR.salida, antes: null, guardada: null, fotoPide: false, fotoHasta: -1, base: null, ana: null, firma: '' });
  function analisis(T) {
    if (T.habP.r2) return PP_PES_APP.analisis(T);
    const E = estado(T), firma = T.up.join('');
    if (E.ana && E.firma === firma) return E.ana;
    if (!E.base) E.base = PP_PES.nucleo(T.n, T.mask, (n, m, i) => ppAfectaLO(T.reg, n, m, i));
    E.ana = PP_PES.analiza(T.n, [...T.sol], E.base); E.firma = firma;
    return E.ana;
  }
  const optima = T => [...analisis(T).optima];
  const quien = (T, k) => (T && T.habP && T.habP.r3 ? ppHabQuien(T.d, k) : null);
  /* ---------- al empezar el nivel ---------- */
  function arranque(T) {
    const E = estado(T);
    E.arranque = new Set(PP_PES_R3.arranque(T.n, T.mask, optima(T)));
    return E.arranque.size ? tr('Los toques buenos de la primera fila, gratis') : null;
  }
  const EMPIEZA = Object.freeze({
    pArranque: T => arranque(T),
    pVerde: T => { estado(T); return tr('Las filas que ya no hacen falta, en verde'); },
    pCalor: T => { estado(T); return tr('Tras cada toque te digo si te acercas'); },
  });
  // lo llama ppHabAlEmpezarLO: el texto, o null si este compañero no es de estos (los de botón solo preparan su estado)
  function alEmpezar(T, fx) {
    if (fx.pFoto || fx.pGuarda) estado(T);
    const k = Object.keys(EMPIEZA).find(c => fx[c]);
    return k ? EMPIEZA[k](T) : null;
  }
  /* ---------- en cada toque ---------- */
  // antes de un toque normal (no martillo ni bomba; ya con la foto de Marcha atrás hecha): el Arranque lo hace gratis y el Caliente o frío mira dónde estabas
  function antes(T, i) {
    const E = T.habP.r3; if (!E || PP_AYUDA.modo || !T.mask[i]) return;
    if (E.arranque.delete(i)) { T.gratis++; ppFxHabilidad(quien(T, 'pArranque')); ppFlota(tr('¡Toque gratis!'), 270, 275, '#3a8ee6'); }
    E.antes = quien(T, 'pCalor') ? analisis(T).minimo : null;
  }
  // después de cada toque tuyo: la barrita del Caliente o frío
  function trasToque(T) {
    const E = T.habP.r3; if (!E || E.antes === null || T.hecho) return;
    const r = PP_PES_R3.calor(E.calor, E.antes, analisis(T).minimo);
    E.calor = r.nivel; E.antes = null;
    ppFlota(r.sube ? tr('¡Caliente!') : tr('Frío…'), 270, 275, r.sube ? '#ff6a3a' : '#3a8ee6');
  }
  // lo que la foto de Marcha atrás guarda de estas (se mezcla con PP_HAB.foto): las casillas del Arranque y la barrita
  function foto(T) {
    const E = T.habP.r3; if (!E) return {};
    return { r3arranque: [...E.arranque], r3calor: E.calor };
  }
  function deshace(T, f) {
    const E = T.habP.r3; if (!E || !f || !f.r3arranque) return;
    E.arranque = new Set(f.r3arranque); E.calor = f.r3calor; E.antes = null;
  }
  /* ---------- los botones ---------- */
  // Foto de la solución: la solución mínima se ve 2 segundos (la cuenta del tiempo, al pintar)
  function fotoSol(id) {
    const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
    estado(T).fotoPide = true; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Mira bien! 2 segundos'), 270, 240, '#ff8a2a'); play('ppPista');
    ppBarraAyudas();
  }
  // ¿se está viendo la Foto ahora? (la primera vez que se pinta tras pedirla, arranca su tiempo). Devuelve las casillas o null
  function fotoVista(T, t) {
    const E = T.habP && T.habP.r3; if (!E) return null;
    if (E.fotoPide) { E.fotoPide = false; E.fotoHasta = t + FOTO_SEG; }
    return t < E.fotoHasta ? optima(T) : null;
  }
  // Guardar partida: la primera pulsación guarda; la segunda vuelve a lo guardado (y ahí se gasta)
  function guarda(id) {
    const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
    const E = estado(T);
    if (!E.guardada) {
      E.guardada = Object.freeze({ ...PP_HAB.foto(T), ...PP_PES_APP.foto(T), ...foto(T) });
      ppFxHabilidad(id); ppFlota(tr('¡Partida guardada! Pulsa otra vez para volver'), 270, 240, '#4fc964'); play('ppPista');
      ppBarraAyudas(); return;
    }
    vuelve(T, id);
  }
  // vuelve a la partida guardada y gasta el Guardar partida. true si ha vuelto
  function vuelve(T, id) {
    const E = estado(T), f = E.guardada, r = f ? PP_HAB.vuelve(f) : { ok: false };
    if (!r.ok) return false;
    Object.assign(T, r.tablero, { habModo: null }); PP_PES_APP.deshace(T, f); deshace(T, f);
    E.guardada = null; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1; T.habP.foto = null;
    PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡De vuelta a tu partida guardada!'), 270, 240, '#4fc964'); play('ppCura');
    ppBarraAyudas();
    return true;
  }
  // al quedarte sin toques con una partida guardada, vuelves a ella sola (con el botón ya no se puede: el nivel está parado). Lo llama ppHabRescata
  function alSinToques(T) {
    const id = guardada(T) && ppHabQuien(T.d, 'pGuarda');
    return id ? vuelve(T, id) : false;
  }
  // ¿hay partida guardada? (su botón se ve encendido)
  const guardada = T => !!(T && T.habP && T.habP.r3 && T.habP.r3.guardada);
  // Filas en verde: las filas que ya no necesitan toques (vacío si no está en el equipo)
  const verdes = T => (quien(T, 'pVerde') ? PP_PES_R3.filasVerdes(T.n, T.mask, optima(T)) : []);
  // la barrita del Caliente o frío (null si no está en el equipo)
  const calor = T => (quien(T, 'pCalor') ? T.habP.r3.calor : null);
  return Object.freeze({ alEmpezar, antes, trasToque, foto, deshace, fotoSol, fotoVista, guarda, guardada, alSinToques, verdes, calor });
})();

;
// Fans of Pop · VISTA PREVIA DEL SATELITÍN (adaptador; tarea 152, nodo B3c): con el Satelitín en el equipo de Pesadilla, dejar el dedo sobre una
// burbuja sin levantarlo enseña qué casillas cambiarían; al soltar tras verlo no se gasta toque. Un toque corto va como siempre, pero se da al
// SOLTAR (sin Satelitín el toque se da al pulsar, como antes: este archivo no entra). Si el dedo se va de la burbuja antes de verlo, no hay toque.
// Los dedos llegan desde js/principal.js; lo que se ve lo pinta js/comun/mundos/pesadilla-pinta.js. Los tableros de Pesadilla son de 6x6 como mucho:
// no tienen zoom (js/comun/zoom/zoom-tablero.js), y con él activo este archivo no actúa.
'use strict';
const PP_VISTA = (() => {
  const ESPERA = 350, MARGEN = 14;   // ms hasta que se ve; píxeles del lienzo que puede moverse el dedo sin que cuente como arrastre
  const est = { id: null, T: null, i: -1, x: 0, y: 0, ver: false, fuera: false, reloj: 0 };
  const libre = () => { clearTimeout(est.reloj); Object.assign(est, { id: null, T: null, i: -1, ver: false, fuera: false, reloj: 0 }); };
  // ¿ahora un toque en la burbuja va por la vista previa? Solo en un nivel de Pesadilla con Satelitín y sin otra ayuda eligiendo burbuja
  function aplica(T) {
    if (!T || !T.habP || !PP_PES_APP.quien(T, 'pVista') || !ppHabLibre(T) || PP_PANT.actual !== 'sala') return false;
    return !T.habModo && !PP_AYUDA.modo && !PP_ZOOM.activo(T.n);
  }
  const celdaEn = (T, x, y) => { const i = ppCeldaEn(ppGeom(T.n), x, y); return i >= 0 && T.mask[i] ? i : -1; };
  function muestra() {
    if (est.id === null || !PP_P || PP_P.T !== est.T) { libre(); return; }   // otro tablero: no hay nada que soltar
    if (!aplica(est.T)) return;   // (cortinilla, ayuda eligiendo...) no se enseña nada; el dedo sigue siendo nuestro y al soltar se resuelve (arriba)
    est.ver = true; play('ppPista'); ppFxHabilidad(PP_PES_APP.quien(est.T, 'pVista'));
  }
  // pulsar: true si el Satelitín se queda con el dedo (entonces el toque, si lo hay, se da al soltar)
  function abajo(id, x, y) {
    const T = PP_P && PP_P.T;
    if (est.id !== null || !aplica(T)) return false;
    const i = celdaEn(T, x, y); if (i < 0) return false;
    Object.assign(est, { id, T, i, x, y, ver: false, fuera: false }); est.reloj = setTimeout(muestra, ESPERA);
    return true;
  }
  // mover: viendo, la vista sigue al dedo; sin ver, alejarse de la burbuja lo deja en arrastre (ya no habrá toque)
  function mueve(id, x, y) {
    if (id !== est.id) return false;
    if (est.ver) { const i = celdaEn(est.T, x, y); if (i >= 0) est.i = i; return true; }
    if (Math.hypot(x - est.x, y - est.y) > MARGEN) est.fuera = true;
    return true;
  }
  // soltar: tras ver, nada; sin ver y sin arrastre, el toque de siempre (ppToque mira si ahora vale; si el tablero ya no es el mismo, nada)
  function arriba(id) {
    if (id !== est.id) return false;
    const { T, i, ver, fuera } = est; libre();
    if (!ver && !fuera && PP_P && PP_P.T === T) ppToque(i);
    return true;
  }
  // las casillas que enseña ahora (con cómo cambiarían), o [] si no hay vista
  const celdas = T => (est.ver && est.T === T ? PP_PES.vista(T.n, T.mask, T.up, est.i, (n, m, i) => ppAfectaLO(T.reg, n, m, i)) : []);
  return Object.freeze({ abajo, mueve, arriba, cancela: libre, celdas });
})();

;
// Fans of Pop · LOLA EXPLICA LA REGLA DE LA PESADILLA DEL VALLE (adaptador; tarea 574, sigue a la 572 y a PP_PES_REGLA, regiones/pesadilla-reglas.js).
// La primera vez que juegas la Pesadilla de cada regla (aspa, aspa grande, larga, damero, aspa y cruz) Lola dice UNA frase corta y la manita señala una
// burbuja con sus casillas brillando (lo que cambiaría): enseñar jugando, sin leer (Pepins, 09-12-2026, boceto A). Desaparece con el primer toque. Aparte, en
// el mundo del damero cada burbuja lleva su marca durante todo el nivel: X = aspa, + = cruz (boceto C). Sin arte nuevo: solo trazos. Las frases están en
// PP_TUTO (js/comun/pantallas/lola.js, claves pes_<regla>); lo llaman ppTutorialesCamino (js/comun/partida/partida.js) y ppPesPinta (pesadilla-pinta.js).
'use strict';
const PP_PES_LOLA = (() => {
  const COLOR = Object.freeze({ brillo: '#ffd23f', tinta: '#1a1030', marca: '#ffffff' });
  // la clave de la frase de una regla (null si esa Pesadilla es la de siempre y no hay nada nuevo que explicar)
  const claveDe = reg => (reg && PP_TUTO['pes_' + reg] ? 'pes_' + reg : null);
  // al empezar un nivel de Pesadilla: si Lola dice la frase ahora (primera vez), el tablero guarda su demostración: la burbuja de la solución y lo que cambiaría
  function explica(T, d) {
    const k = claveDe(d.reg); if (!T || !d.lo || !k) return;
    const antes = !!SAVE.tuto[k]; ppTutorial(k);
    if (antes || !SAVE.tuto[k] || !T.sol.size) return;
    const i = [...T.sol][0];
    T.demo = { i, celdas: ppAfectaLO(T.reg, T.n, T.mask, i) };
  }
  // ¿se ve ahora la demostración? Hasta el primer toque, y no mientras entra el tablero
  const verDemo = T => !!(T.demo && !T.tocado && !T.hecho);
  // la marca de una burbuja del damero: X (aspa) o + (cruz), con borde oscuro para verse sobre cualquier color
  function marca(c, cx, cy, r, aspa) {
    const k = r * 0.36; c.lineCap = 'round';
    for (const [col, ancho] of [[COLOR.tinta, 9], [COLOR.marca, 5]]) {
      c.lineWidth = ancho; c.strokeStyle = col; c.beginPath();
      if (aspa) { c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k); c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k); }
      else { c.moveTo(cx - k * 1.2, cy); c.lineTo(cx + k * 1.2, cy); c.moveTo(cx, cy - k * 1.2); c.lineTo(cx, cy + k * 1.2); }
      c.stroke();
    }
  }
  function pintaMarcas(c, T, g, r) {
    c.save(); c.globalAlpha = 0.85;
    for (let i = 0; i < T.up.length; i++) { if (!T.mask[i]) continue; const [cx, cy] = ppCentro(g, i); marca(c, cx, cy, r, (i % T.n + Math.floor(i / T.n)) % 2 === 0); }
    c.restore();
  }
  // las casillas que cambiarían: aro amarillo que late, y en la que se toca, la manita
  function pintaDemo(c, T, g, r, t) {
    const pulso = 0.5 + 0.5 * Math.sin(t * 5);
    c.save();
    for (const i of T.demo.celdas) {
      const [cx, cy] = ppCentro(g, i);
      c.beginPath(); c.arc(cx, cy, r * (1.02 + 0.06 * pulso), 0, Math.PI * 2); c.fillStyle = 'rgba(255,210,63,' + (0.25 + 0.2 * pulso) + ')'; c.fill();
      c.lineWidth = 7; c.strokeStyle = COLOR.tinta; c.stroke(); c.lineWidth = 4; c.strokeStyle = COLOR.brillo; c.stroke();
    }
    c.restore();
    const [mx, my] = ppCentro(g, T.demo.i); ppMano(c, mx, my, t);
  }
  // lo que se pinta encima del tablero de Pesadilla (lo llama ppPesPinta)
  function pinta(c, T, t) {
    if (!T.lo || !T.reg || T.hecho || PP_FX.entrada > 0.02) return;
    const g = ppGeom(T.n), r = g.celda * 0.4;
    if (T.reg === 'damero') pintaMarcas(c, T, g, r);
    if (verDemo(T)) pintaDemo(c, T, g, r, t);
  }
  return Object.freeze({ claveDe, explica, verDemo, pinta });
})();

;
// Fans of Pop · DIBUJO DE LOS COMPAÑEROS DE PESADILLA DE LA REGIÓN 3 (adaptador; tarea 723): sobre el tablero, las Filas en verde (una banda verde en cada fila
// que ya no necesita toques), la Foto de la solución (aros amarillos en las casillas de la solución, 2 segundos) y la barrita del Caliente o frío (5 rayitas
// de azul a rojo encima del tablero). Sin arte nuevo: solo trazos. Lo llama ppPesPinta (js/comun/mundos/pesadilla-pinta.js); el estado, en
// js/comun/mundos/pesadilla-companeros-r3.js.
'use strict';
const PP_PES_R3_COLOR = Object.freeze({ verde: '#4fc964', foto: '#ffd64a', tinta: '#1a1030', calor: Object.freeze(['#3a8ee6', '#5ab8e8', '#ffd64a', '#ff9a3a', '#ff5a3a']) });
// una fila en verde: banda redondeada de la primera a la última casilla de la forma en esa fila
function ppPesR3PintaFila(c, g, mask, y) {
  const xs = []; for (let x = 0; x < g.n; x++) if (mask[y * g.n + x]) xs.push(x);
  if (!xs.length) return;
  const x0 = xs[0], x1 = xs[xs.length - 1];
  c.save(); c.lineWidth = 5; c.strokeStyle = PP_PES_R3_COLOR.verde; c.fillStyle = 'rgba(79,201,100,0.2)';
  c.beginPath(); c.roundRect(g.x + x0 * g.celda - 4, g.y + y * g.celda + 3, (x1 - x0 + 1) * g.celda + 8, g.celda - 6, g.celda / 2); c.fill(); c.stroke(); c.restore();
}
// una casilla de la Foto: aro amarillo con brillo
function ppPesR3PintaFoto(c, cx, cy, r) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 1.05, 0, Math.PI * 2); c.fillStyle = 'rgba(255,214,74,0.35)'; c.fill();
  c.lineWidth = 7; c.strokeStyle = PP_PES_R3_COLOR.tinta; c.stroke(); c.lineWidth = 4; c.strokeStyle = PP_PES_R3_COLOR.foto; c.stroke(); c.restore();
}
// la barrita del Caliente o frío: 5 rayitas, encendidas hasta su nivel
function ppPesR3PintaCalor(c, g, nivel) {
  const n = PP_PES_R3.CALOR.tope, ancho = 26, hueco = 5, total = n * ancho + (n - 1) * hueco, x0 = g.x + g.lado / 2 - total / 2, y = g.y - 30;
  c.save();
  for (let k = 0; k < n; k++) {
    c.beginPath(); c.roundRect(x0 + k * (ancho + hueco), y, ancho, 16, 6);
    c.fillStyle = k < nivel ? PP_PES_R3_COLOR.calor[k] : 'rgba(255,255,255,0.35)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = PP_PES_R3_COLOR.tinta; c.stroke();
  }
  c.restore();
}
// lo que se pinta encima del tablero de un nivel de Pesadilla con estos compañeros (nada si no hay ninguno o aún entra el tablero)
function ppPesPintaR3(c, T, t) {
  if (!T.habP || !T.habP.r3 || T.hecho || PP_FX.entrada > 0.02) return;
  const g = ppGeom(T.n), r = g.celda * 0.4;
  for (const y of PP_PES_R3_APP.verdes(T)) ppPesR3PintaFila(c, g, T.mask, y);
  const foto = PP_PES_R3_APP.fotoVista(T, t);
  if (foto) for (const i of foto) { const [cx, cy] = ppCentro(g, i); ppPesR3PintaFoto(c, cx, cy, r); }
  const calor = PP_PES_R3_APP.calor(T);
  if (calor !== null) ppPesR3PintaCalor(c, g, calor);
}

;
// Fans of Pop · DIBUJO DE LOS COMPAÑEROS DE PESADILLA DE LA REGIÓN 2 (adaptador; tarea 152, nodo B3c): sobre el tablero, la cuenta de la Bola de
// cristal («Mínimo: N»), las X del Descarte, los números de tu mejor intento (Repetición) y las casillas de la Vista previa (naranja: se
// levantaría; azul: se hundiría). Sin arte nuevo: solo trazos. Lo llama ppPintaSala (js/comun/dibujo/pintar.js) tras el tablero; el estado, en
// js/comun/mundos/pesadilla-companeros.js y el dedo, en js/comun/mundos/pesadilla-vista.js.
'use strict';
const PP_PES_COLOR = Object.freeze({ sube: '#ff8a2a', baja: '#3a8ee6', tacha: '#e0344a', intento: '#1f9ea0', tinta: '#1a1030' });
// la X roja del Descarte sobre una burbuja
function ppPesPintaTacha(c, cx, cy, r) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 0.95, 0, Math.PI * 2); c.fillStyle = 'rgba(26,16,48,0.35)'; c.fill();
  c.lineCap = 'round'; const k = r * 0.5;
  for (const [color, ancho] of [[PP_PES_COLOR.tinta, 11], [PP_PES_COLOR.tacha, 6]]) {
    c.lineWidth = ancho; c.strokeStyle = color; c.beginPath(); c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k); c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k); c.stroke();
  }
  c.restore();
}
// el número de tu mejor intento, en un aro
function ppPesPintaNumero(c, cx, cy, r, n) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 0.62, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill();
  c.lineWidth = 5; c.strokeStyle = PP_PES_COLOR.intento; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
  ppTexto(c, String(n), cx, cy + 1, 26, PP_PES_COLOR.tinta, 'center', '#ffffff'); c.restore();
}
// una casilla de la vista previa: aro del color de lo que le pasaría y una flecha (arriba: se levanta; abajo: se hunde)
function ppPesPintaVista(c, cx, cy, r, sube) {
  const col = sube ? PP_PES_COLOR.sube : PP_PES_COLOR.baja, s = sube ? -1 : 1;
  c.save(); c.beginPath(); c.arc(cx, cy, r * 1.05, 0, Math.PI * 2); c.fillStyle = col + '55'; c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
  c.beginPath(); c.moveTo(cx - r * 0.3, cy - s * r * 0.15); c.lineTo(cx + r * 0.3, cy - s * r * 0.15); c.lineTo(cx, cy + s * r * 0.3); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = PP_PES_COLOR.tinta; c.stroke(); c.restore();
}
// el rótulo de la cuenta: «Mínimo: N» (con el núcleo demasiado grande, «Mínimo: N o menos»: solo se sabe una cota)
function ppPesPintaBola(c, T, g) {
  const a = PP_PES_APP.analisis(T); if (!T.sol.size) return;
  ppTexto(c, a.exacto ? tr('Mínimo: {n}', { n: a.minimo }) : tr('Mínimo: {n} o menos', { n: a.minimo }), g.x + g.lado, g.y - 16, 24, '#fff', 'right', PP_PES_COLOR.tinta);
}
// lo que se pinta encima del tablero de un nivel de Pesadilla con estos compañeros (nada si no hay ninguno o aún entra el tablero)
function ppPesPinta(c, T, t) {
  PP_PES_LOLA.pinta(c, T, t);   // la regla de la Pesadilla del Valle: la demostración de Lola y las marcas del damero (pesadilla-lola.js, tarea 574)
  ppPesPintaR3(c, T, t);   // los de la región 3: filas en verde, la Foto de la solución y la barrita del Caliente o frío (js/comun/mundos/pesadilla-pinta-r3.js)
  if (!T.habP || !T.habP.r2 || T.hecho || PP_FX.entrada > 0.02) return;
  const E = T.habP.r2, g = ppGeom(T.n), r = g.celda * 0.4;
  if (PP_PES_APP.quien(T, 'pBola')) ppPesPintaBola(c, T, g);
  if (PP_PES_APP.quien(T, 'pDescarte')) { PP_PES_APP.analisis(T); for (const i of E.marcas) { const [cx, cy] = ppCentro(g, i); ppPesPintaTacha(c, cx, cy, r); } }
  if (E.repite.length) {
    E.repite.forEach((i, k) => { const [cx, cy] = ppCentro(g, i); ppPesPintaNumero(c, cx, cy, r, k + 1); });
    ppTexto(c, tr('Tu mejor intento'), g.x, g.y - 16, 22, '#fff', 'left', PP_PES_COLOR.tinta);
  }
  for (const v of PP_VISTA.celdas(T)) { const [cx, cy] = ppCentro(g, v.i); ppPesPintaVista(c, cx, cy, r, v.sube); }
}

;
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
const ppHabDEquipo = () => ppEquipoDe('D');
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
  t.appendChild(ppBoton(tr('ELEGIR BURBUJA'), 'pp-btn', () => { ppCierra(); p.eligiendo = id; ppFlota(tr('Toca la burbuja que quieras quitar'), 270, 240, '#ff8a2a'); }));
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
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Escudo! La barra no baja este turno'), 270, 240, '#4fc964'); play('ppPremio');
  }
  // le toca al rival: si ya te cubrió un turno, se gasta (lo llama ppNimRival)
  function escudoAcaba(N) { const h = estado(N); if (h.escudoVisto) h.escudoGastado = true; }
  // ¿hay Turbo armado y por gastar? Al acabar tu jugada, en vez de pasar al rival, vuelves a jugar (lo llama ppNimListo)
  const turboArmado = N => !!(N.habD && N.habD.turbo);
  function turboJuega(T) {
    const N = T.nim, id = ppHabDQuien('dTurbo');
    gasta(N, 'dTurbo'); N.habD.turbo = false;
    N.fila = null; N.esta = []; N.inicio = null; N.pistaNim = null;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Turbo! Vuelves a jugar'), 270, 240, '#ff8a2a'); play('ppSalto');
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
    ppFlota(h.turbo ? tr('Turbo: tras tu jugada, vuelves a jugar') : tr('Turbo desactivado'), 270, 240, '#ff8a2a');
    ppBarraAyudas();
  }
  // Prohibido el paso, Regalito y Cañonazo: el botón pone a elegir (otra pulsación, cancela); el siguiente toque en el tablero lo aplica
  function eligeBoton(id, k) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const N = T.nim, h = estado(N);
    if (N.esta.length) { ppFlota(tr('Úsalo al empezar tu turno'), 270, 240, '#ff6ec7'); return; }
    if (k === 'dCierra' && mesaFilas(T).filter(v => v > 0).length < 2) { ppFlota(tr('Solo queda una fila: no se puede cerrar'), 270, 240, '#ff6ec7'); return; }
    h.modo = h.modo === k ? null : k; PP_AYUDA.modo = null; if (N.habD3) { N.habD3.modo = null; N.habD3.desde = null; }   // y el Teletransporte a medias (región 3)
    if (h.modo) ppFlota(fraseDe(k), 270, 240, '#ff8a2a');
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
    if (!r.ok) { ppFlota(tr('Toca una burbuja que ya hizo pop'), 270, 240, '#ff6ec7'); return; }
    T.up = r.up; PP_FX.celdas[i] = { t: 0, dir: 'sube', demora: 0 };
    gasta(N, 'dRegalo'); luce(id, i, tr('¡Regalito! Una burbuja más'));
  }
  function corta(T, N, i, id) {
    const r = PP_DUELO_MESA.parte(T.mask, T.up, N.grupo || PP_DUELO_MESA.base(T.n, T.mask), i);
    if (!r.ok) { ppFlota(r.error === 'sin_resto' ? tr('Ahí no se puede cortar: tiene que quedar algo a cada lado') : tr('Toca una burbuja que esté arriba'), 270, 240, '#ff6ec7'); return; }
    if (!N.grupo) { N.motorBase = N.motor; N.motor = null; }   // el motor de la escalera de duelos no conoce las filas partidas: se juega con la cuenta del Nim por grupos
    N.grupo = r.grupo; gasta(N, 'dCanon'); luce(id, i, tr('¡Fila partida en dos!'));
  }
  function cierra(T, N, i, id) {
    const g = grupoDe(T, i);
    if (!T.up[i] || !PP_DUELO_MESA.cierreValido(mesaFilas(T), g)) { ppFlota(tr('Esa fila no se puede cerrar'), 270, 240, '#ff6ec7'); return; }
    estado(N).cerrado = g; gasta(N, 'dCierra'); luce(id, i, tr('¡Fila cerrada para el rival!'));
  }
  function luce(id, i, frase) {
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, 'tablero', i); ppFlota(frase, 270, 240, '#ff8a2a'); play('ppSalto'); ppBarraAyudas();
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

;
// Fans of Pop · HABILIDADES DE DUELOS DE LA REGIÓN 3 (aplicación; tarea 723): los cinco escondidos de día del Mundo Píxel en los niveles con duelo contra la
// máquina (no en el del CEO ni contra gente). Todas con botón en la barra de ayudas (con la miniatura del compañero; se va al gastarlo), una vez por duelo
// (dos a las 5 estrellas): Teletransporte (dTele: tocas una burbuja y luego un hueco de otra fila), Lag (dLag: armado, al pulsar ¡LISTO! el rival tiene que
// reventar 2 o más), Encoger (dEncoger: las filas de 3 o más pierden 1 al momento), Doble fila (dDoble: armada, ese turno vales en dos filas) y Pausa
// (dPausa: ese turno la barra de estrellas no baja; solo en duelos con barra). Las que cambian las filas solo en duelos por filas, como las de la región 2.
// Su lógica pura, en js/comun/nim/duelo-mesa-r3.js; los ganchos, en js/comun/nim/nimnivel.js, js/comun/nim/duelo-cruz.js y js/comun/tienda/potenciadores.js.
'use strict';
const PP_HAB_D3 = (() => {
  // su estado en el duelo: usadas de cada una, la que se está eligiendo, la burbuja de salida del Teletransporte, lo armado y las filas tocadas este turno
  const estado = N => (N.habD3 = N.habD3 || { usadas: {}, modo: null, desde: null, lag: false, lagRival: false, doble: false, filas: [], pausa: false });
  const porFilas = N => !N.regla || N.regla === 'filas';
  // las que piden duelo por filas y la de la barra de estrellas
  const FILAS = Object.freeze({ dTele: true, dLag: true, dEncoger: true, dDoble: true });
  const leQueda = (N, k) => PP_HAB.queda(ppHabDUsos(k), estado(N).usadas[k]);
  const gasta = (N, k) => { const h = estado(N); h.usadas[k] = (h.usadas[k] || 0) + 1; h.modo = null; };
  // el tablero cambiado por Encoger o Teletransporte pasa a ser la foto del principio de tu turno (no se apila: DESHACER no lo devuelve y sigue llevándote al turno anterior)
  const retrata = T => { const f = T.nim.fotos; if (f && f.length) f.pop(); ppNimFoto(T); };
  const libre = T => !!T && !!T.nim && T.nim.turno === 'yo' && !T.nim.fin && !T.nim.previa && !T.hecho && !ppCortActiva();
  const grupo = T => T.nim.grupo || PP_DUELO_MESA.base(T.n, T.mask);
  function luce(id, frase, i) {
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, i === undefined ? undefined : 'tablero', i); ppFlota(frase, 270, 240, '#ff8a2a'); play('ppSalto'); ppBarraAyudas();
  }
  // ¿sale su botón? Le queda una vez y vale en este duelo
  const vale = (N, k) => leQueda(N, k) && (!FILAS[k] || porFilas(N)) && (k !== 'dPausa' || !!N.barra);
  // ¿está encendido? (eligiendo o armado)
  const activa = (h, k) => h.modo === k || (k === 'dLag' && h.lag) || (k === 'dDoble' && h.doble);
  const BOTON = Object.freeze({ dTele: id => elige(id), dLag: id => arma(id, 'lag'), dEncoger: id => encoge(id), dDoble: id => arma(id, 'doble'), dPausa: id => pausa(id) });
  // los botones: uno por compañero de duelo de la región 3 que aún puede ayudar (los llama ppBarraAyudas, js/comun/tienda/potenciadores.js)
  function botones(barra, T) {
    const N = T.nim; if (N.dm) return;   // con manía, como los de la región 2, no actúan
    for (const k of Object.keys(BOTON)) {
      const id = ppHabDQuien(k); if (!id || !vale(N, k)) continue;
      const bt = document.createElement('button'), nombre = tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
      bt.type = 'button'; bt.className = 'pp-ayuda' + (activa(estado(N), k) ? ' pp-activa' : ''); bt.dataset.id = id;   // su hueco del equipo (ppBarraEquipoDuelo)
      bt.appendChild(ppMiniatura('sl-' + id, 52));
      bt.insertAdjacentHTML('beforeend', `<b>${tr('GRATIS')}</b><i>${nombre}</i>`);
      bt.setAttribute('aria-label', nombre);
      bt.onclick = () => { play('select'); pulsa(k); };
      barra.appendChild(bt);
    }
  }
  // al empezar tu turno, sin nada reventado aún
  function alEmpezarTurno(T) {
    if (T.nim.esta.length) { ppFlota(tr('Úsalo al empezar tu turno'), 270, 240, '#ff6ec7'); return false; }
    return true;
  }
  // Teletransporte: el botón pone a elegir (otra pulsación, lo cancela)
  function elige() {
    const T = PP_P && PP_P.T; if (!libre(T) || !alEmpezarTurno(T)) return;
    const h = estado(T.nim); h.modo = h.modo === 'dTele' ? null : 'dTele'; h.desde = null; PP_AYUDA.modo = null; if (T.nim.habD) T.nim.habD.modo = null;   // y deja la elección de la región 2 que hubiera a medias
    if (h.modo) ppFlota(tr('Toca la burbuja que quieras pasar a otra fila'), 270, 240, '#ff8a2a');
    ppBarraAyudas();
  }
  // Lag y Doble fila: pulsarlo lo arma (otra vez, lo desarma); se gastan al usarse
  function arma(id, clave) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const h = estado(T.nim);
    if (clave === 'doble' && !alEmpezarTurno(T)) return;
    h[clave] = !h[clave]; h.modo = null;
    const frases = { lag: [tr('Lag: el rival tendrá que hacer pop en 2 o más'), tr('Lag desactivado')], doble: [tr('Doble fila: este turno puedes usar dos filas'), tr('Doble fila desactivada')] };
    ppFlota(frases[clave][h[clave] ? 0 : 1], 270, 240, '#ff8a2a');
    ppBarraAyudas();
  }
  function encoge(id) {
    const T = PP_P && PP_P.T; if (!libre(T) || !alEmpezarTurno(T)) return;
    const r = PP_DUELO_R3.encoge(T.mask, T.up, grupo(T));
    if (!r.ok) { ppFlota(tr('Ninguna fila tiene 3 o más'), 270, 240, '#ff6ec7'); return; }
    T.up = r.up; for (const i of r.quitadas) PP_FX.celdas[i] = { t: 0, dir: 'pop', demora: 0 };
    gasta(T.nim, 'dEncoger'); luce(id, tr('¡Encogidas! Las filas largas pierden 1'));
    retrata(T);
  }
  function pausa(id) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    estado(T.nim).pausa = true; gasta(T.nim, 'dPausa'); luce(id, tr('¡Pausa! La barra no baja este turno'));
  }
  // el toque del Teletransporte: la burbuja de salida y luego el hueco. true si el toque era para eso (lo llama ppNimToque)
  function toque(T, i) {
    const N = T.nim, h = N.habD3; if (!h || h.modo !== 'dTele') return false;
    if (!libre(T) || i < 0 || !T.mask[i]) return true;
    if (h.desde === null) {
      if (!PP_DUELO_R3.salidaValida(T.mask, T.up, i)) { ppFlota(tr('Toca una burbuja que esté arriba'), 270, 240, '#ff6ec7'); return true; }
      h.desde = i; ppFlota(tr('Ahora toca un hueco de otra fila'), 270, 240, '#ff8a2a'); return true;
    }
    const r = PP_DUELO_R3.teletransporta(T.mask, T.up, grupo(T), h.desde, i);
    if (!r.ok) { ppFlota(r.error === 'misma_fila' ? tr('Tiene que ser otra fila') : tr('Toca un hueco donde ya hizo pop'), 270, 240, '#ff6ec7'); return true; }
    PP_FX.celdas[h.desde] = { t: 0, dir: 'pop', demora: 0 }; PP_FX.celdas[i] = { t: 0, dir: 'sube', demora: 0.15 };
    T.up = r.up; h.desde = null; gasta(N, 'dTele');
    luce(ppHabDQuien('dTele'), tr('¡Teletransporte!'), i);
    retrata(T);
    return true;
  }
  // el Turbo da otra jugada: sus filas empiezan de cero (si la Doble fila ya se gastó, se acaba)
  function nuevaJugada(N) { const h = N.habD3; if (!h) return; if (h.filas.length > 1) h.doble = false; h.filas = []; }
  // la burbuja de salida elegida, para marcarla (o null)
  const salida = N => (N.habD3 && N.habD3.modo === 'dTele' ? N.habD3.desde : null);
  // Doble fila: ¿vale tocar en la fila `fila`? (null: no hay Doble fila armada y manda la regla de siempre). Lo llama ppNimToque
  function filaVale(N, fila) {
    const h = N.habD3; if (!h || !h.doble) return null;
    return PP_DUELO_R3.filaVale(h.filas, fila, true);
  }
  // apunta la fila del toque; la segunda fila gasta la Doble fila
  function anota(N, fila) {
    const h = N.habD3; if (!h || !h.doble || h.filas.includes(fila)) return;
    h.filas.push(fila);
    if (h.filas.length === 2) { gasta(N, 'dDoble'); luce(ppHabDQuien('dDoble'), tr('¡Doble fila!')); }
  }
  // al pulsar ¡LISTO! y pasar el turno al rival: el Lag armado pasa a su turno; la Pausa y la Doble fila se acaban
  function finTurno(N) {
    const h = N.habD3; if (!h) return;
    if (h.lag) { h.lag = false; h.lagRival = true; gasta(N, 'dLag'); luce(ppHabDQuien('dLag'), tr('¡Lag! El rival tiene que hacer pop en 2 o más')); }
    h.pausa = false; h.doble = false; h.filas = []; h.modo = null; h.desde = null;
  }
  // lo que manda en el turno del rival: cuántas tiene que reventar como mínimo (1 sin Lag)
  const minimoRival = N => (N.habD3 && (N.habD3.lagRival || N.habD3.lag) ? 2 : 1);
  // tras jugar el rival, el Lag se acaba
  const rivalJugo = N => { if (N.habD3) N.habD3.lagRival = false; };
  // ¿gana el rival que mueve ahora? Con Lag, solo sus jugadas de 2 o más (null: sin Lag, manda lo de siempre)
  function ganaRival(T, cerrado) {
    const N = T.nim; if (minimoRival(N) < 2) return null;
    return PP_DUELO_R3.ganaSin(ppFilasDuelo(T), cerrado, 2, ppNimGana);
  }
  // la barra de estrellas está parada este turno (lo mira ppDcReloj, js/comun/nim/duelo-cruz.js)
  const pausada = N => !!(N.habD3 && N.habD3.pausa);
  // al volver atrás con Deshacer: nada a medias (lo gastado no vuelve)
  function vuelveA(N) { const h = N.habD3; if (h) { h.modo = null; h.desde = null; h.lag = false; h.doble = false; h.filas = []; } }
  // pulsar el botón de una (también lo usan los tests)
  const pulsa = k => { const id = ppHabDQuien(k); if (id) BOTON[k](id); };
  return Object.freeze({ botones, pulsa, toque, salida, nuevaJugada, filaVale, anota, finTurno, minimoRival, rivalJugo, ganaRival, pausada, vuelveA, leQueda });
})();

;
// Fans of Pop · NIVELES DUELO (Daniel, 30-10-2026: el pop-it en solitario le parecía demasiado fácil y eligió la mezcla): los
// niveles difíciles y los jefes del camino son un duelo Nim contra el rival del mundo (PP_RIVALES y ppNivelNim en niveles.js),
// sobre la forma de tablero del nivel. Por turnos, cada uno revienta las que quiera de UNA fila y pulsa ¡LISTO!; pierde quien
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
function ppNimToque(i) {
  const T = PP_P.T, N = T.nim;
  if (ppHabDQuitaToque(N, i)) return;   // el Pellizco antes del primer turno (js/comun/nim/habilidades-duelo.js)
  if (PP_HAB_D2.mesaToque(T, i)) return;   // Prohibido el paso, Regalito y Cañonazo: elegir fila o burbuja (js/comun/nim/habilidades-duelo.js)
  if (PP_HAB_D3.toque(T, i)) return;   // el Teletransporte de la región 3: la burbuja y el hueco (js/comun/nim/habilidades-duelo-r3.js)
  if (N.fin || N.turno !== 'yo' || i < 0 || !T.mask[i] || !T.up[i]) return;
  if (N.regla === 'tramo') { ppDcArrastraEmpieza(T, i); return; }   // el jefe del mundo: se desliza (js/comun/nim/duelo-cruz.js)
  const fila = PP_HAB_D2.grupoDe(T, i);   // la fila, o el trozo de fila si el Cañonazo la ha partido
  const doble = PP_HAB_D3.filaVale(N, fila);   // con la Doble fila armada valen dos filas (null: sin ella, la regla de siempre)
  if (doble !== null ? !doble : N.motor ? !ppDcPuede(T, i) : N.fila !== null && fila !== N.fila) { ppFlota(N.motor ? ppDcAvisoRegla(N) : tr('¡Solo en la misma fila!'), 270, 240, '#ff6ec7'); play('ppDano'); return; }
  if (!N.esta.length) { if (N.antes === null || N.antes === undefined) N.antes = ppNimGanaT(T); N.inicio = Array.from(T.up); }   // ¿empezabas tu turno ganando? (la de la PRIMERA jugada del turno: con Turbo no se recalcula) y el tablero de entonces
  N.fila = fila; N.esta.push(i); ppMarcaDentro(true); ppLolaToque(); PP_HAB_D3.anota(N, fila);
  T.up[i] = 0; T.pops++;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { if (PP_DM.activo(N)) PP_DM.juegaYo(T, N.esta); else ppNimFin(T, false); return; }   // has reventado la última (con manía, lo decide el motor: js/comun/nim/duelo-manias-juego.js)
  ppNimBoton();
}
function ppNimListo() {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N || N.fin || N.turno !== 'yo' || !N.esta.length) return;
  if (PP_DM.activo(N)) { PP_DM.juegaYo(T, N.esta); return; }   // con manía, la jugada entera al motor (js/comun/nim/duelo-manias-juego.js)
  // un error: empezabas ganando y le dejas al rival una posición en la que gana él
  // (con el Turbo armado, vuelves a jugar y el error se mira al acabar la segunda; con una fila cerrada, solo cuentan las jugadas que el rival puede hacer; el error ya no quita estrellas: solo avisa; tarea 798)
  const turbo = PP_HAB_D2.turboArmado(N);
  // con el Lag armado, solo cuentan las jugadas de 2 o más del rival (js/comun/nim/habilidades-duelo-r3.js)
  const conLag = PP_HAB_D3.ganaRival(T, PP_HAB_D2.cierreRival(N)), ganaRival = conLag === null ? PP_HAB_D2.ganaRival(T) : conLag;
  if (!turbo && N.antes && ganaRival) { N.errores++; ppDcError(N); if (N.errores === 1) ppFlota(tr('Hmm… eso le viene bien'), 270, 240, '#ff8a2a'); }
  if (turbo) { PP_HAB_D3.nuevaJugada(N); PP_HAB_D2.turboJuega(T); return; }
  PP_HAB_D3.finTurno(N);   // el Lag pasa al turno del rival; la Pausa y la Doble fila se acaban
  N.turno = 'rival'; N.fila = null; N.esta = []; N.inicio = null; N.antes = null; N.pistaNim = null; ppNimBoton(); ppBarraAyudas();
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
  if (abre) ppFlota(tr('¡Empieza {n}!', { n: tr(ppSlimeDe(N.rival).nombre) }), 270, 240, '#ff8a2a');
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
  if (ultima) setTimeout(() => { if (PP_P && PP_P.T === T && !N.fin) { N.turno = 'yo'; N.fila = null; N.rivalEsta = null; ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); } }, 500);
}
function ppNimFin(T, gano, soloVentana = false) {
  const N = T.nim;
  if (T.d.esc) { ppEscDueloFin(T, gano); return; }   // el duelo por un compañero escondido acaba a su manera (js/comun/coleccion/escondidos-duelo.js)
  if (gano && !soloVentana && PP_DM.otroAsalto(T)) return;   // el jefazo: ganado el primer asalto, entra el segundo (js/comun/nim/duelo-manias-juego.js)
  if (!soloVentana) {
    N.fin = gano ? 'gana' : 'pierde'; N.pistaNim = null; ppNimBoton(); ppBarraAyudas();
    ppMarcaDentro(false);
    if (gano) { SAVE.dueloNivel = (SAVE.dueloNivel || 0) + 1; ppGuarda(); T.hecho = true; T.toques = 0; PP_P.salas++; setTimeout(() => { if (PP_P && PP_P.T === T) ppSalaHecha(); }, 900); return; }
    T.hecho = true; PP_TRAMOS_PARTIDA.pierde(T);   // js/comun/partida/tramos-juego.js
    ppPierdeVida(); ppApuntaFallo(T.d); play('ppDano'); ppVibra([30, 40, 30]); ppFxDano(); ppGuardaCamino();
  }
  setTimeout(() => { if (PP_P && PP_P.T === T && N.fin === 'pierde') ppNimVentanaDerrota(T, N); }, soloVentana ? 0 : 900);
}
// la ventana de «te ha ganado» del duelo; también a donde vuelve el NO de confirmar deshacer con perlas (tarea 438)
function ppNimVentanaDerrota(T, N) {
  const t = ppAbre(`<h2>${tr('¡{n} te ha ganado!', { n: tr(ppSlimeDe(N.rival).nombre) })}</h2><p class="pp-sub">${ppInfinitas() ? `${tr('Te ha tocado la última burbuja.')} ${PP_INFINITAS.frase()}` : `${tr('Te ha tocado la última burbuja.')} ${ppQuedanTexto()}`}</p>`);
  // como el +5 movimientos de Candy Crush: deshacer tu última jugada y recuperar el corazón
  const n = ppTengo('deshacer'), b = ppBoton('', 'pp-btn', () => ppConfirmaAyuda('deshacer', ppEsc(tr('DESHACER Y SEGUIR')), () => ppNimDeshacer(true), () => { if (PP_P && PP_P.T === T && N.fin === 'pierde') ppNimVentanaDerrota(T, N); else ppCierra(); }));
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
}
/* ---------- dibujo ---------- */
// arriba: los corazones y el monedero (los pinta el marcador), el rival con su nombre, el título, de quién es el turno
// y la regla en dos líneas. Todo grande (tarea #129); lo que no cabe en su sitio encoge.
function ppMarcadorNim(c, T, t) {
  const N = T.nim, br = PP_FX.brilla.rival || 0, rival = tr(ppSlimeDe(N.rival).nombre);
  ppSlimeRepuestoOImagen(c, N.rival, 400, 58 - br * 12, 36, t, 1);   // a la izquierda del botón de pausa
  ppTextoCabe(c, rival, 400, 106, 24, 130, '#fff', '#3a3a6a');
  if (!N.barra) for (let k = 0; k < 3; k++) ppEstrella(c, 262 + k * 34, 86, 30, k < ppEstrellas(T));   // sin barra, entre el monedero y el rival (con barra, al lado del tablero: ppPintaFilaNim)
  ppTextoCabe(c, T.titulo || '', 145, 134, 34, 230, '#ffd64a', '#7a4a8a');
  const txt = N.fin ? (N.fin === 'gana' ? tr('¡Ganas!') : tr('¡Gana {n}!', { n: rival })) : N.turno === 'yo' ? tr('Tu turno') : tr('Piensa {n}…', { n: rival });
  ppTextoCabe(c, txt, 395, 136, 36, 220, N.turno === 'yo' ? '#ffd64a' : '#fff', '#c43a84');
  ppReglaDuelo(c, 163, 30, '#7a4a8a', '#fff', N.regla, N);
  ppDmCabecera(c, N, 163 + 52, 30);   // la manía del jefe, debajo (js/comun/nim/duelo-manias-pinta.js)
}
// la regla del duelo en dos líneas (tarea #129): arriba en el camino, debajo del tablero en el duelo de la portada
// (con manía en diagonal, la regla dice también la diagonal; con «Al revés», la segunda línea la dice la manía)
function ppReglaDuelo(c, y, tam, col, borde, regla = 'filas', N = null) {
  const dm = N && N.dm, texto = dm && dm.diagonal ? PP_DC_REGLA_DIAG[regla] : PP_DC_REGLA[regla];
  ppTextoCabe(c, tr(texto || PP_DC_REGLA.filas), 270, y, tam, 480, col, borde);
  if (!(dm && dm.mania === 'alreves')) ppTextoCabe(c, tr('¡Pierde quien haga pop en la última!'), 270, y + Math.round(tam * 0.86), tam, 480, col, borde);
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

;
// Fans of Pop · DUELOS NUEVOS (aplicación; tarea 486, ADR 266): la escalera de reglas de los duelos contra la máquina.
// El difícil de cada mundo sigue por filas; el jefe de cada mundo juega fila o columna deslizando por burbujas seguidas
// ('tramo'); el jefe final de región, fila o columna tocando las que quieras ('cruz'). Los jefes van en tableros de hasta 16 burbujas
// para que el rival, la Pista y el Deshacer sigan siendo exactos. El rival ya no falla al azar: ve más o menos jugadas (su `vista`).
// Las estrellas van en una barra que se vacía solo en tu turno, un minuto por estrella (tarea 798: los errores ya no quitan); ganando nunca bajas de 1.
// Las reglas, puras: js/comun/nim/duelo-reglas.js, js/comun/nim/duelo-estrellas.js y js/comun/nim/duelo-escalera.js. Las cifras: js/modos/duelo/ajustes-duelos.js.
// La parte del generador de niveles (regla, tablero y vista de cada duelo) está en js/comun/nim/duelo-nivel.js.
// Con el flag cerrado nada de esto se usa: d.nim no lleva `regla` y nimnivel.js sigue como siempre.
'use strict';
/* ---------- empezar ---------- */
// lo nuevo del estado del duelo (T.nim): la barra de estrellas (en todos, también el de un escondido; tarea 798) y su motor de reglas.
// Sin regla (duelo de un escondido), sin motor: sigue el Nim por filas de nimnivel.js
function ppDcEmpieza(T) {
  const N = T.nim, regla = T.d.nim.regla, cfg = PP_CFG.dueloCruz;
  let burbujas = 0; for (let i = 0; i < T.mask.length; i++) if (T.mask[i] && T.up[i]) burbujas++;
  N.barra = PP_DUELO_ESTRELLAS.crea({ seg: PP_DUELO_ESTRELLAS.segPorEstrella(burbujas, cfg.barra), trozo: cfg.trozo });
  if (!regla) return;
  N.regla = regla; N.vista = T.d.nim.vista; N.motor = PP_DUELO_REGLAS.crea(regla, T.n, T.mask);
  N.inicio = null; N.arrastre = null;
  PP_DM.empieza(T);   // el jefe con manía: su motor (js/comun/nim/duelo-manias-juego.js)
}
// ¿gana quien mueve? Con el motor nuevo si lo hay; si no (flag cerrado, duelo del CEO de la portada), la cuenta del Nim por filas
const ppNimGanaT = T => (T.nim && T.nim.motor ? T.nim.motor.gana(T.up) : ppNimGana(ppFilasDuelo(T)));
/* ---------- tu turno: tocar (filas y cruz) ---------- */
// ¿puede la burbuja i sumarse a lo que llevas reventado este turno? (N.inicio: el tablero al empezar tu turno)
function ppDcPuede(T, i) {
  const N = T.nim;
  return N.motor.encamino(N.inicio || T.up, [...N.esta, i]);
}
const ppDcAvisoRegla = N => (N.dm && N.dm.diagonal ? tr('¡Solo en la misma fila, columna o diagonal!') : N.regla === 'filas' ? tr('¡Solo en la misma fila!') : tr('¡Solo en la misma fila o columna!'));
/* ---------- tu turno: deslizar (tramo) ---------- */
// las celdas en línea recta de a hasta b (misma fila o columna), o null
// (con `diagonal`, también en diagonal: los jefes del Valle Arcoíris)
function ppDcSegmento(n, a, b, diagonal = false) {
  const [ax, ay, bx, by] = [a % n, Math.floor(a / n), b % n, Math.floor(b / n)], diag = diagonal && Math.abs(ax - bx) === Math.abs(ay - by);
  if (ax !== bx && ay !== by && !diag) return null;
  const paso = ax === bx ? n : ay === by ? 1 : (bx - ax) * (by - ay) > 0 ? n + 1 : n - 1, k = Math.abs(b - a) / paso, dir = b >= a ? 1 : -1, s = [];
  for (let j = 0; j <= k; j++) s.push(a + dir * paso * j);
  return s.sort((x, y) => x - y);
}
// el dedo baja en la burbuja i: empieza el tramo
function ppDcArrastraEmpieza(T, i) {
  const N = T.nim;
  if (!(N.dm ? N.motor.encamino(T.up, [i]) : N.motor.legal(T.up, [i]))) return;   // con manía basta con que empiece una jugada (mínimo 2)
  N.arrastre = { desde: i, celdas: [i] }; ppMarcaDentro(true); ppLolaToque(); play('select');
}
// el dedo pasa por la celda i: el tramo va de la primera a esta si es legal (si no, se queda como estaba)
function ppDcArrastra(T, i) {
  const N = T.nim, a = N && N.arrastre; if (!a || i < 0 || N.turno !== 'yo' || N.fin) return;
  const s = ppDcSegmento(T.n, a.desde, i, !!(N.dm && N.dm.diagonal));
  if (s && s.length !== a.celdas.length && N.motor.legal(T.up, s)) { a.celdas = s; play('select'); }
}
// el dedo se levanta: se revientan las del tramo y le toca al rival
function ppDcSuelta(T) {
  const N = T.nim, a = N && N.arrastre; if (!a) return;
  N.arrastre = null;
  if (N.turno !== 'yo' || N.fin) return;
  if (PP_DM.activo(N)) { PP_DM.juegaYo(T, a.celdas); return; }   // con manía: el motor la mira, la aplica y dice qué pasa (js/comun/nim/duelo-manias-juego.js)
  if (!N.motor.legal(T.up, a.celdas)) return;
  if (N.antes === null || N.antes === undefined) N.antes = N.motor.gana(T.up);   // la de la primera jugada del turno (con Turbo no se recalcula; ppNimListo la borra al pasar el turno)
  for (const i of a.celdas) { T.up[i] = 0; T.pops++; N.esta.push(i); }
  ppFxToque(T, a.celdas[0], { pops: a.celdas, grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { ppNimFin(T, false); return; }   // has reventado la última
  ppNimListo();
}
// el gesto se ha cancelado: el tramo a medias se descarta sin reventar nada
function ppDcCancela(T) { T.nim.arrastre = null; }
/* ---------- el rival ---------- */
// las burbujas que revienta el rival: ve `vista` medias jugadas; con el Despiste del equipo, a veces solo ve la siguiente
function ppDcRivalCeldas(T) {
  const N = T.nim, despiste = Math.random() < ppHabDFallo(0);
  return N.motor.elige(T.up, despiste ? 1 : N.vista, Math.random);
}
/* ---------- la barra de estrellas ---------- */
// corre solo en tu turno: parada en el del rival, con la cortinilla, la pausa, una ventana o Lola hablando (lo llama el bucle, js/principal.js)
function ppDcReloj(T, dt) {
  const N = T && T.nim; if (!N || !N.barra || N.fin || N.turno !== 'yo' || N.previa) return;
  if (PP_PANT.pausa || !$pp('#pp-modal').hidden || ppCortActiva() || PP_LOLA.actual) return;
  if (ppDcHabilidadPara(N)) return;
  N.barra = PP_DUELO_ESTRELLAS.avanza(N.barra, dt);
}
// ¿la para una habilidad este turno? La Pausa de la Consolita (js/comun/nim/habilidades-duelo-r3.js) o el Escudo del Conejo Muralla en tu primer
// turno (js/comun/nim/habilidades-duelo.js; la primera vez lo dice)
function ppDcHabilidadPara(N) {
  if (PP_HAB_D3.pausada(N)) return true;
  if (!PP_HAB_D2.escudoCubre(N)) return false;
  PP_HAB_D2.escudoEstrena(N);
  return true;
}
// ¿se ve PARADA en la barra? En el turno del rival y cuando la para una habilidad (sin efectos: solo para pintar)
const ppDcParada = N => !N.fin && (N.turno !== 'yo' || PP_HAB_D3.pausada(N) || PP_HAB_D2.escudoCubre(N));
function ppDcError(N) { if (N.barra) N.barra = PP_DUELO_ESTRELLAS.error(N.barra); }
/* ---------- ayudas ---------- */
// Pista con el motor: la jugada que gana desde aquí (o, a mitad de turno, lo que falta de ella). Devuelve las celdas, [] si ya está, o null
function ppDcPistaCeldas(T) {
  const N = T.nim;
  if (!N.esta.length) return N.motor.ganadora(T.up);
  return N.motor.ganadoraCon(N.inicio, N.esta);
}
// Deshacer tras perder: la última foto tuya desde la que aún se gana
function ppDcVuelta(T) {
  const fotos = T.nim.fotos || [];
  for (let k = fotos.length - 1; k >= 0; k--) if (T.nim.dm ? PP_DM.ganaFoto(T.nim, fotos[k]) : T.nim.motor.gana(fotos[k].up)) return k;   // con manía, con lo que guardaba su motor
  return fotos.length - 1;
}
// Lola marca con aros la jugada que gana desde aquí y lo dice (sin cobrar); false si no hay ninguna
function ppDcMarcaGanadora(T) {
  const N = T.nim, j = N.motor.ganadora(T.up);
  if (!j) return false;
  ppDcLolaMarca(N, j, N.regla === 'tramo' ? tr('Lola: «Desliza por estas»') : tr('Lola: «Haz pop en estas»'));
  return true;
}
function ppDcLolaMarca(N, celdas, frase) {
  N.pistaNim = celdas; ppNimPistaLuce(N); play('ppPista');
  ppFlota(frase, 270, 240, '#3a8ee6');
}
// la Pista (cobra solo si dice algo útil): la jugada entera, lo que falta de ella, que ya está, o que así ya no se gana
function ppDcPista(T) {
  const N = T.nim, celdas = ppDcPistaCeldas(T);
  if (!celdas) {
    ppFlota(N.esta.length ? tr('Lola: «Con estas ya no se puede ganar. Prueba Deshacer.»') : tr('Lola: «Ahora no hay jugada segura… ¡a ver si se equivoca!»'), 270, 240, '#ff8a2a');
    return;
  }
  if (!ppPagaPista(N)) return;
  if (!celdas.length) ppDcLolaMarca(N, [], tr('Lola: «¡Así está perfecto! Pulsa ¡LISTO!»'));
  else if (N.esta.length) ppDcLolaMarca(N, celdas, tr('Lola: «Haz pop en estas también»'));
  else ppDcMarcaGanadora(T);
  ppBarraAyudas();
}

;
// Fans of Pop · DUELOS NUEVOS (dibujo; tarea 486, ADR 266): la línea en juego (fila, columna o tramo que llevas, la cruz de la primera
// burbuja en 'cruz' y la jugada del rival) y la barra de 3 estrellas de arriba, que se vacía en tu turno. La lógica, en js/comun/nim/duelo-cruz.js.
'use strict';
// una cápsula alrededor de unas celdas que están en la misma fila o columna
function ppDcCapsula(c, g, celdas, color, t) {
  if (ppDcEsDiagonal(g.n, celdas)) { ppDcCapsulaDiagonal(c, g, celdas, color, t); return; }
  const xs = celdas.map(i => i % g.n), ys = celdas.map(i => Math.floor(i / g.n));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  c.save(); c.lineWidth = 6; c.strokeStyle = color; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.beginPath(); c.roundRect(g.x + x0 * g.celda + 2, g.y + y0 * g.celda + 2, (x1 - x0 + 1) * g.celda - 4, (y1 - y0 + 1) * g.celda - 4, g.celda / 2); c.stroke(); c.restore();
}
// ¿van en diagonal? (dos o más celdas sin fila ni columna repetida)
function ppDcEsDiagonal(n, celdas) {
  return celdas.length > 1 && new Set(celdas.map(i => i % n)).size === celdas.length && new Set(celdas.map(i => Math.floor(i / n))).size === celdas.length;
}
// la cápsula girada que va de la primera a la última celda de una diagonal
function ppDcCapsulaDiagonal(c, g, celdas, color, t) {
  const orden = celdas.slice().sort((a, b) => a - b), [x0, y0] = ppCentro(g, orden[0]), [x1, y1] = ppCentro(g, orden[orden.length - 1]);
  const largo = Math.hypot(x1 - x0, y1 - y0), r = g.celda * 0.48;
  c.save(); c.lineWidth = 6; c.strokeStyle = color; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  c.beginPath(); c.roundRect(-largo / 2 - r, -r, largo + 2 * r, 2 * r, r); c.stroke(); c.restore();
}
// todas las celdas de la forma en la fila y en la columna de i (la cruz de la primera burbuja en 'cruz'), y sus diagonales si el jefe juega en diagonal
function ppDcCruzDe(T, i) {
  const x = i % T.n, y = Math.floor(i / T.n), fila = [], col = [], d1 = [], d2 = [];
  for (let k = 0; k < T.n; k++) { fila.push(y * T.n + k); col.push(k * T.n + x); }
  if (!(T.nim && T.nim.dm && T.nim.dm.diagonal)) return [fila, col];
  for (let k = -T.n; k <= T.n; k++) {
    if (x + k >= 0 && x + k < T.n && y + k >= 0 && y + k < T.n) d1.push((y + k) * T.n + x + k);
    if (x - k >= 0 && x - k < T.n && y + k >= 0 && y + k < T.n) d2.push((y + k) * T.n + x - k);
  }
  return [fila, col, d1, d2].filter(l => l.length > 1);
}
// el tramo que vas deslizando: la cápsula y un velo dorado sobre cada burbuja que se va a reventar al soltar
function ppDcPintaTramo(c, g, celdas, t) {
  c.save(); c.fillStyle = 'rgba(255,214,74,0.45)'; c.strokeStyle = '#ffd64a'; c.lineWidth = 5;
  for (const i of celdas) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.42, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.restore();
  ppDcCapsula(c, g, celdas, '#ffd64a', t);
}
// lo que se marca en el tablero de un duelo nuevo (lo llama ppPintaFilaNim, js/comun/nim/nimnivel.js)
function ppDcPintaLinea(c, T, t) {
  const N = T.nim, g = ppGeom(T.n), oro = '#ffd64a';
  if (N.fin) return;
  if (N.turno !== 'yo') { if (N.rivalEsta && N.rivalEsta.length) ppDcCapsula(c, g, N.rivalEsta, '#8a8aa8', t); return; }
  if (N.arrastre) { ppDcPintaTramo(c, g, N.arrastre.celdas, t); return; }
  if (!N.esta.length) return;
  if (N.esta.length === 1 && N.regla === 'cruz') { for (const l of ppDcCruzDe(T, N.esta[0])) ppDcCapsula(c, g, l, oro, t); return; }
  ppDcCapsula(c, g, N.esta, oro, t);
}
// la barra de estrellas (tarea 798): de pie a la derecha del tablero, en el hueco entre la bandeja y el borde (Pepins eligió la C del boceto),
// una cápsula que se vacía de arriba abajo, partida en tres trozos con cada estrella sobre el suyo (la de abajo no se apaga nunca). La que
// estás a punto de perder late sus últimos segundos y, cuando no corre, encima sale un redondel de pausa. Los duelos van en tableros de 4 a 6
// (siempre 440 de lado, ppLadoTablero): el hueco es el mismo en todos
function ppDcPintaBarra(c, T, t) {
  const N = T.nim, B = PP_DUELO_ESTRELLAS, v = B.valor(N.barra), g = ppGeomBase(T.n), w = 14, alto = g.lado - 40;
  const x = Math.min(540 - 14, g.x + g.lado + 36), abajo = g.y + 20 + alto, parada = ppDcParada(N);
  c.save(); c.translate(x, abajo); c.rotate(-Math.PI / 2); ppDcPintaCapsula(c, 0, -w / 2, alto, w, Math.max(w, alto * v / 3)); c.restore();
  c.save(); c.lineWidth = 3; c.strokeStyle = '#5a2a4a';
  for (let k = 1; k < 3; k++) { const y = abajo - alto * k / 3; c.beginPath(); c.moveTo(x - w / 2 + 2, y); c.lineTo(x + w / 2 - 2, y); c.stroke(); }
  c.restore();
  const q = B.queda(N.barra), late = !parada && q !== null && q <= PP_CFG.dueloCruz.avisoSeg, k0 = Math.ceil(v) - 1;
  for (let k = 0; k < 3; k++) ppEstrella(c, x, abajo - alto * (k + 0.5) / 3, k === k0 && late ? 24 * (1.12 + Math.sin(t * 12) * 0.12) : 24, v > k);
  if (parada) ppDcPintaParada(c, x, g.y + 2);
}
// la cápsula, como los medidores de Rouflage pero vaciándose: borde oscuro, fondo hundido y el relleno de color con brillo. Se pinta tumbada
// (de pie, girada); el degradado va fijo (rosa al principio, oro al final): al vaciarse, se van los colores de las estrellas que pierdes
function ppDcPintaCapsula(c, x, top, w, h, lleno) {
  c.save();
  c.fillStyle = 'rgba(60,20,50,0.55)'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#ff6eb5'); g.addColorStop(0.5, '#ff8a2a'); g.addColorStop(1, '#ffd64a');
  c.fillStyle = g; c.beginPath(); c.roundRect(x, top, lleno, h, h / 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.roundRect(x + h / 4, top + 3, Math.max(0, lleno - h / 2), h / 4, h / 8); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#5a2a4a'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.stroke();
  c.restore();
}
// el redondel azul de pausa encima de la barra: está parada (sin texto: se entiende sin leer)
function ppDcPintaParada(c, cx, cy) {
  c.save();
  c.fillStyle = '#3a8ee6'; c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff'; c.fillRect(cx - 5, cy - 6, 4, 12); c.fillRect(cx + 1, cy - 6, 4, 12);
  c.restore();
}
// la primera línea de la regla del duelo según su tipo (la segunda, «pierde quien haga pop en la última», es la de siempre: ppReglaDuelo)
const PP_DC_REGLA = Object.freeze({ filas: 'Una sola fila por turno', tramo: 'Burbujas seguidas, en fila o en columna', cruz: 'Las que quieras, de una fila o columna' });
// con los jefes del Valle Arcoíris (manías en diagonal, tarea 152)
const PP_DC_REGLA_DIAG = Object.freeze({ tramo: 'Seguidas, en fila, columna o diagonal', cruz: 'Las que quieras, de una fila, columna o diagonal' });

;
// Fans of Pop · LAS MANÍAS EN EL DUELO (aplicación; tarea 152, nodo A10b): une el motor con manías (js/comun/nim/duelo-manias.js) al duelo de siempre
// (js/comun/nim/nimnivel.js y duelo-cruz.js). El motor guarda lo que el tablero no dice (golpes de las duras, línea cerrada, brotes, dorada); aquí
// se le pasa cada jugada entera al acabar el turno, se copia lo que devuelve al tablero (las duras que aguantan vuelven, el brote sube) y se
// decide si repite, de quién es el turno y quién gana. El jefazo pelea a dos asaltos: ganado el primero, entra el segundo; perder el segundo
// solo repite el segundo (PP_P.asaltos, se guarda con el camino). Sin manía (d.nim sin `mania`) nada de esto se usa.
'use strict';
// ¿el duelo que se juega ahora lleva manía? (para apagar lo que el motor de la manía no conoce)
const ppDmEnJuego = () => !!(typeof PP_P !== 'undefined' && PP_P && PP_P.T && PP_P.T.d && PP_P.T.d.nim && PP_P.T.d.nim.mania);
const PP_DM = (() => {
  const activo = N => !!(N && N.dm);
  // el estado del motor con el tablero `up` y el turno de quien mueve
  const con = (N, up, turno = N.dm.e.turno) => ({ ...N.dm.e, up: Array.from(up), turno });
  // el motor con la forma que espera el duelo de siempre (todo por `up`): el rival elige con su turno
  function adaptador(N) {
    const m = N.dm.m;
    return Object.freeze({
      legal: (up, celdas) => m.legal(con(N, up), celdas),
      encamino: (up, celdas) => m.encamino(con(N, up), celdas),
      gana: up => m.gana(con(N, up)),
      distancia: up => m.distancia(con(N, up)),
      ganadora: up => m.ganadora(con(N, up)),
      ganadoraCon: (up, celdas) => m.ganadoraCon(con(N, up), celdas),
      elige: (up, vista, azar) => m.elige(con(N, up, 'rival'), vista, azar),
      jugadas: up => m.jugadas(con(N, up)),
    });
  }
  // al empezar el duelo (lo llama ppDcEmpieza): el motor de la manía en lugar del de siempre
  function empieza(T) {
    const x = T.d.nim; if (!x.mania) return;
    const m = PP_DUELO_MANIAS.crea({ regla: x.regla, n: T.n, mask: Array.from(T.mask), diagonal: !!x.diagonal, mania: x.mania, duras: x.duras, dorada: x.dorada, planeta: x.planeta, gemelas: x.gemelas });
    const N = T.nim;
    N.dm = { m, e: m.inicio(Array.from(T.up)), mania: x.mania, diagonal: !!x.diagonal, duras: x.duras || [], planeta: x.planeta, gemelas: x.gemelas, n: T.n, mask: Array.from(T.mask) };
    N.motor = adaptador(N);
  }
  // lo que cae ADEMÁS de `celdas` jugando desde el tablero `up` (planeta y gemelas; [] con las otras manías): para la vista previa y los avisos
  function extras(N, up, celdas) {
    const d = N.dm, esp = ['planeta', 'gemelas', 'planetagemelas'].includes(d.mania);
    if (!esp || typeof PP_DM_EXPANDE === 'undefined') return [];
    return PP_DM_EXPANDE.extras({ n: N.dm.n, mask: N.dm.mask, mania: d.mania, planeta: d.planeta, gemelas: d.gemelas }, celdas, up);
  }
  // si cayó algo extra, lo dice corto: su anillo y/o su gemela
  function avisaExtras(N, celdas, ex) {
    if (!ex.length) return;
    const gem = new Set((N.dm.gemelas || []).flat()), todas = new Set([...celdas, ...ex]);
    const anillo = N.dm.planeta !== undefined && N.dm.planeta !== null && todas.has(N.dm.planeta) ? new Set(PP_DM_EXPANDE.anillo(N.dm.n, N.dm.mask, N.dm.planeta)) : new Set();
    if (ex.some(c => anillo.has(c))) ppFlota(tr('¡Cae también su anillo!'), 270, 280, '#ff9a3c');
    if (ex.some(c => gem.has(c))) ppFlota(tr('¡Y su gemela!'), 270, 320, '#ff8fc8');
  }
  // ¿es una dura que aún no se ha tocado? (aguanta el primer pop)
  const duraEntera = (N, i) => N.dm.duras.includes(i) && !N.dm.e.golpes.includes(i);
  // copia al tablero el que devuelve el motor: lo que cae revienta, lo que vuelve (dura que aguanta, brote) sube; las duras tocadas se agrietan
  function copia(T, up, tocadas) {
    const pops = [], subes = [];
    for (let i = 0; i < T.up.length; i++) {
      if (T.up[i] && !up[i]) { pops.push(i); T.pops++; } else if (!T.up[i] && up[i]) subes.push(i);
      T.up[i] = up[i] ? 1 : 0;
    }
    const grietas = tocadas.filter(i => up[i] && !subes.includes(i));
    const i0 = [...pops, ...subes, ...grietas][0];
    if (i0 !== undefined) ppFxToque(T, i0, { pops, grietas, subes, hecho: false });
  }
  const limpiaTurno = N => { N.fila = null; N.esta = []; N.inicio = null; N.antes = null; N.pistaNim = null; };
  // tu jugada entera (al soltar el tramo o al pulsar ¡LISTO!): `N.inicio` o el tablero de ahora es el de antes de jugar
  function juegaYo(T, celdas) {
    const N = T.nim, d = N.dm, antes = con(N, N.inicio || T.up, 'yo');
    if (!d.m.legal(antes, celdas)) { ppFlota(aviso(N, celdas), 270, 240, '#ff6ec7'); play('ppDano'); return; }
    const gano = d.m.gana(antes), r = d.m.aplica(antes, celdas);
    const malo = r.fin ? r.fin !== 'yo' : r.repite ? !d.m.gana(r.estado) : d.m.gana(r.estado);
    if (gano && malo) { N.errores++; ppDcError(N); if (N.errores === 1) ppFlota(tr('Hmm… eso le viene bien'), 270, 240, '#ff8a2a'); }
    const ex = extras(N, antes.up, celdas);
    d.e = r.estado; copia(T, r.estado.up, celdas); limpiaTurno(N); avisaExtras(N, celdas, ex);
    if (r.fin) { ppNimFin(T, r.fin === 'yo'); return; }
    if (r.brote !== null && r.brote !== undefined) ppFlota(tr('¡Le ha brotado una burbuja!'), 270, 240, '#4fc964');
    if (r.repite) { ppFlota(tr('¡Burbuja dorada! Juegas otra vez'), 270, 240, '#ffb400'); ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); return; }
    N.turno = 'rival'; ppNimBoton(); ppBarraAyudas();
    setTimeout(() => ppNimRival(T), 700);
  }
  // una burbuja de la jugada del rival: cae (o se agrieta si es una dura entera); con la última se aplica la jugada entera
  function popRival(T, i, ultima) {
    const N = T.nim; if (!PP_P || PP_P.T !== T || N.fin) return;
    if (!duraEntera(N, i)) { T.up[i] = 0; T.pops++; }
    ppFxToque(T, i, { pops: T.up[i] ? [] : [i], grietas: T.up[i] ? [i] : [], subes: [], hecho: false });
    if (ultima) setTimeout(() => terminaRival(T), 300);
  }
  function terminaRival(T) {
    const N = T.nim, d = N.dm; if (!PP_P || PP_P.T !== T || N.fin) return;
    const antes = Array.from(T.up); for (const i of N.rivalEsta || []) antes[i] = 1;
    const r = d.m.aplica(con(N, antes, 'rival'), N.rivalEsta), ex = extras(N, antes, N.rivalEsta);
    d.e = r.estado; copia(T, r.estado.up, []); avisaExtras(N, N.rivalEsta, ex);
    if (r.fin) { ppNimFin(T, r.fin === 'yo'); return; }
    if (r.repite) { ppFlota(tr('¡{n} coge la dorada y repite!', { n: tr(ppSlimeDe(N.rival).nombre) }), 270, 240, '#ffb400'); setTimeout(() => ppNimRival(T), 900); return; }
    setTimeout(() => { if (PP_P && PP_P.T === T && !N.fin) { N.turno = 'yo'; N.fila = null; N.rivalEsta = null; ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); } }, 300);
  }
  // por qué no vale lo que llevas: la manía o la regla
  function aviso(N, celdas) {
    if (N.dm.mania === 'tope3' && celdas.length > 3) return tr('¡Como mucho 3 por turno!');
    if (N.dm.mania === 'minimo2') return tr('¡Mínimo dos, si quedan!');
    if (N.dm.mania === 'candado' && N.dm.e.cand) return tr('¡Esa línea está cerrada!');
    if (N.dm.mania === 'dosfilas') return tr('¡Como mucho en dos líneas!');
    return N.dm.diagonal ? tr('¡Solo en la misma fila, columna o diagonal!') : ppDcAvisoRegla(N);
  }
  // DESHACER: la foto guarda también el estado del motor
  const foto = N => (activo(N) ? N.dm.e : null);
  function vuelveA(N, destino) { if (activo(N) && destino.dm) N.dm.e = destino.dm; }
  // ---- el jefazo a dos asaltos ----
  const claveAsalto = d => (d.dif || 0) + ':' + d.g;
  function segundoDe(d) {
    const s = d.nim.segundo, { lado, mask, need, ...resto } = s;
    return { ...d, lado, mask, need, nim: { ...d.nim, ...resto, duras: resto.duras, dorada: resto.dorada, planeta: resto.planeta, gemelas: resto.gemelas, asalto: 2, segundo: null } };
  }
  // al entrar en el jefazo: si ya ganaste el primer asalto, directo al segundo (lo llama ppEntraEn)
  const asaltoDe = d => (d.nim && d.nim.segundo && PP_P && PP_P.asaltos && PP_P.asaltos[claveAsalto(d)] === 2 ? segundoDe(d) : d);
  // al ganar un duelo (lo llama ppNimFin): tras el primer asalto entra el segundo (true); tras el segundo, se borra la marca
  function otroAsalto(T) {
    const d = T.d; if (!d.nim || !d.nim.asalto || !PP_P) return false;
    PP_P.asaltos = PP_P.asaltos || {};
    if (d.nim.asalto === 2 || !d.nim.segundo) { delete PP_P.asaltos[claveAsalto(d)]; ppGuardaCamino(); return false; }
    PP_P.asaltos[claveAsalto(d)] = 2; ppGuardaCamino();
    T.nim.fin = 'gana'; ppNimBoton(); ppBarraAyudas(); play('ppPremio');
    ppFlota(tr('¡Primer asalto ganado! Ahora el segundo'), 270, 240, '#4fc964');
    setTimeout(() => { if (PP_P && PP_P.T === T) ppEntraEn(segundoDe(d), T.titulo); }, 1600);
    return true;
  }
  // ¿se ganaba desde esa foto de DESHACER? (con lo que guardaba el motor entonces)
  const ganaFoto = (N, foto) => N.dm.m.gana({ ...(foto.dm || N.dm.e), up: Array.from(foto.up), turno: 'yo' });
  return { activo, ganaFoto, extras, empieza, juegaYo, popRival, aviso, foto, vuelveA, asaltoDe, otroAsalto, duraEntera };
})();

;
// Fans of Pop · LAS MANÍAS EN EL DUELO (dibujo; tarea 152, nodo A10b): la línea cerrada del candado (velo rosa y su candado), la burbuja dorada
// que brilla, la nata de las duras que aún aguantan un pop (ppDmUpVisto) y la manía en la cabecera. Todo por código; lo llaman ppPintaFilaNim y ppMarcadorNim
// (js/comun/nim/nimnivel.js). La lógica, js/comun/nim/duelo-manias-juego.js.
'use strict';
// lo que dice la cabecera de cada manía (la tercera línea, bajo la regla)
const PP_DM_TEXTO = Object.freeze({
  tope3: 'Como mucho 3 por turno', minimo2: 'Mínimo 2 por turno, si quedan', candado: 'No vale la línea que acaba de usar el otro',
  dorada: 'Quien hace pop en la dorada repite', dosfilas: 'Puedes jugar en dos líneas a la vez', alreves: '¡Hoy GANA quien haga pop en la última!',
  duras: 'Las de nata aguantan un pop', rebrote: 'Tras tu turno brota una burbuja (2 veces)',
  planeta: 'Si tocas el planeta, cae su anillo', gemelas: 'Si quitas una gemela, cae su pareja', planetagemelas: 'Planeta y gemelas a la vez',
});
// colores de la región 4: el planeta naranja y las dos parejas de gemelas (rosa y menta; nada de lila ni gris)
const PP_DM_COLOR_PLANETA = '#ffb36b', PP_DM_COLORES_GEMELAS = Object.freeze(['#ff8fc8', '#7fe8d4']);
const PP_DM_AGUJERO_GEMELAS = Object.freeze(['i-agujero-rosa', 'i-agujero-menta']);
// las celdas de una línea por su nombre: f<y> fila, c<x> columna, d<k> diagonal ↘ (k = x - y + n - 1), a<k> diagonal ↙ (k = x + y)
function ppDmCeldasLinea(n, nombre) {
  const k = Number(nombre.slice(1)), t = nombre[0], out = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if ((t === 'f' && y === k) || (t === 'c' && x === k) || (t === 'd' && x - y + n - 1 === k) || (t === 'a' && x + y === k)) out.push(y * n + x);
  }
  return out;
}
// el candado de la línea cerrada: el kawaii de todo Pop (img-liso/candado.svg; Daniel eligió la opción B el 06-12-2026, tarea 673). Se pide
// la primera vez que hace falta y se pinta en cuanto llega (el lienzo se repinta cada fotograma); sin navegador (los tests), nada
const PP_DM_CANDADO = { im: null };
function ppDmCandado(c, x, y, s) {
  if (!PP_DM_CANDADO.im && typeof Image !== 'undefined') {
    const im = PP_DM_CANDADO.im = new Image();
    im.onerror = () => setTimeout(() => { PP_DM_CANDADO.im = null; }, 1000);   // si falla (la red del móvil), se vuelve a pedir al cabo de 1 s
    im.src = ppDibujoRuta('candado', '.svg');
  }
  const im = PP_DM_CANDADO.im, k = s * 1.5;
  if (im && im.complete && im.naturalWidth) c.drawImage(im, x - k / 2, y - k / 2, k, k);
}
function ppDmPintaCandado(c, T, g) {
  const cand = T.nim.dm.e.cand; if (!cand) return;
  const celdas = ppDmCeldasLinea(T.n, cand).filter(i => T.mask[i]);
  c.save(); c.fillStyle = 'rgba(255,110,181,0.30)';   // velo rosa, nada de lila (tarea 673)
  for (const i of celdas) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.46, 0, Math.PI * 2); c.fill(); }
  c.restore();
  const [x, y] = ppCentro(g, celdas[0]); ppDmCandado(c, x - g.celda * 0.36, y - g.celda * 0.32, g.celda * 0.42);
}
function ppDmPintaDorada(c, T, g, t) {
  const i = T.nim.dm.e.dorada; if (i === null || i === undefined || !T.up[i]) return;
  const [x, y] = ppCentro(g, i), r = g.celda * 0.4;
  c.save(); c.globalAlpha = 0.55 + Math.sin(t * 5) * 0.2; c.fillStyle = '#ffc22e'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.lineWidth = 5; c.strokeStyle = '#fff3b0'; c.beginPath(); c.arc(x, y, r + 4 + Math.sin(t * 5) * 2, 0, Math.PI * 2); c.stroke();
  c.restore();
}
// la nata: la de nata que aún aguanta un pop se ve como la doble de los niveles (el dibujo de Yoshi con nata, 'b-<color>-doble'):
// el tablero y las caritas la pintan con este `up` (Pepins, 09-12-2026; antes era una nube pintada por código)
const ppDmUpVisto = (T, i) => (T.up[i] === 1 && PP_DM.activo(T.nim) && PP_DM.duraEntera(T.nim, i) ? 2 : T.up[i]);
// ---- planeta y gemelas (tarea 748): todo por código sobre el tablero, con el zoom de ppGeom ----
// la insignia de una esquina de la burbuja: el dibujo de Yoshi si ya ha llegado; si no, un círculo con el color de la manía
function ppDmInsignia(c, k, x, y, lado, col) {
  if (PP_IMG[k]) { ppDibujaEn(c, k, x, y, lado, true); return; }
  c.beginPath(); c.arc(x, y, lado * 0.32, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1a1030'; c.stroke();
}
// la casilla planeta, mientras siga arriba: su dibujo pequeño en la esquina (no tapa el color de la burbuja) y su anillo, con un aro suave
function ppDmPintaPlaneta(c, T, g, t) {
  const d = T.nim.dm, p = d.planeta;
  if (p === null || p === undefined || !T.up[p]) return;
  c.save(); c.lineWidth = 3; c.strokeStyle = PP_DM_COLOR_PLANETA; c.setLineDash([5, 7]); c.globalAlpha = 0.3 + Math.sin(t * 3) * 0.08;
  for (const i of PP_DM_EXPANDE.anillo(T.n, T.mask, p)) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.46, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  const [x, y] = ppCentro(g, p); c.save(); c.globalAlpha = 0.95;
  ppIconoEsp(c, 'i-planeta', x + g.celda * 0.2, y - g.celda * 0.2, g.celda * 0.62, PP_DM_COLOR_PLANETA); c.restore();
}
// la línea fina punteada y curva entre dos gemelas
function ppDmPintaUnion(c, g, a, b, col, t) {
  const [ax, ay] = ppCentro(g, a), [bx, by] = ppCentro(g, b), mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay;
  c.save(); c.globalAlpha = 0.6; c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([6, 8]); c.lineDashOffset = -t * 12;
  c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx - dy * 0.18, my + dx * 0.18, bx, by); c.stroke(); c.restore();
}
// una pareja de gemelas: halo y insignia en cada casilla que siga arriba y la línea entre las dos
function ppDmPintaPareja(c, T, g, par, k, t) {
  const col = PP_DM_COLORES_GEMELAS[k % 2], arriba = par.filter(i => T.up[i]);
  if (arriba.length === 2) ppDmPintaUnion(c, g, par[0], par[1], col, t);
  for (const i of arriba) {
    const [x, y] = ppCentro(g, i);
    // solo el aro del color (con relleno la burbuja se veía apagada, casi gris)
    c.save(); c.globalAlpha = 0.8 + Math.sin(t * 3 + k) * 0.12; c.lineWidth = 4; c.strokeStyle = col; c.beginPath(); c.arc(x, y, g.celda * 0.47, 0, Math.PI * 2); c.stroke(); c.restore();
    ppDmInsignia(c, PP_DM_AGUJERO_GEMELAS[k % 2], x + g.celda * 0.2, y - g.celda * 0.2, g.celda * 0.4, col);
  }
}
// VISTA PREVIA: las burbujas que caerían además de las que llevas (aro pulsante del color de la manía). El motor es el que manda; esto solo enseña
function ppDmPintaPrevia(c, T, g, t) {
  const N = T.nim, d = N.dm;
  if (N.turno !== 'yo' || N.fin) return;
  const celdas = [...N.esta, ...(N.arrastre ? N.arrastre.celdas : [])]; if (!celdas.length) return;
  const gem = new Map(); (d.gemelas || []).forEach((par, k) => par.forEach(i => gem.set(i, PP_DM_COLORES_GEMELAS[k % 2])));
  c.save(); c.lineWidth = 6;
  for (const i of PP_DM.extras(N, N.inicio || T.up, celdas)) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i);
    c.strokeStyle = gem.get(i) || PP_DM_COLOR_PLANETA; c.globalAlpha = 0.6 + Math.sin(t * 8) * 0.3;
    c.beginPath(); c.arc(x, y, g.celda * (0.46 + Math.sin(t * 8) * 0.03), 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}
// el planeta y las gemelas de la manía (si la lleva)
function ppDmPintaEspacio(c, T, g, t) {
  const d = T.nim.dm; if (!['planeta', 'gemelas', 'planetagemelas'].includes(d.mania)) return;
  ppDmPintaPlaneta(c, T, g, t);
  (d.gemelas || []).forEach((par, k) => ppDmPintaPareja(c, T, g, par, k, t));
  ppDmPintaPrevia(c, T, g, t);
}
// lo que pinta la manía sobre el tablero (lo llama ppPintaFilaNim)
function ppDmPinta(c, T, t) {
  if (!PP_DM.activo(T.nim)) return;
  const g = ppGeom(T.n);
  ppDmPintaDorada(c, T, g, t); ppDmPintaCandado(c, T, g); ppDmPintaEspacio(c, T, g, t);
}
// la tercera línea de la cabecera: la manía del jefe (o nada)
function ppDmCabecera(c, N, y, tam) {
  const k = N.dm && PP_DM_TEXTO[N.dm.mania]; if (!k) return;
  ppTextoCabe(c, tr(k), 270, y, Math.round(tam * 0.8), 480, '#ff8a2a', '#fff');
}

;
// Fans of Pop · CHISPAS (tarea #110, «vida al hacer pop»): las cuentas de las chispas de cada pop, del botecito de la bandeja y
// del confeti de fin de nivel. Dominio puro: sin pantalla, sin reloj y sin azar suelto (el azar entra por parámetro, una función
// que da un número de 0 a 1). Devuelve partículas con la misma forma que las de PP_FX.parts (js/comun/dibujo/efectos.js), que las mueve y pinta.
'use strict';
const PP_CHISPAS = (() => {
  // pastel: blanco, amarillo, rosa, azul cielo y verde menta (nada de gris ni lila)
  const COLORES = Object.freeze(['#ffffff', '#fff3a0', '#ffb3d9', '#9fdcff', '#a8f0c6']);
  const VIDA = 0.45, TOPE = 400, BOTE_DUR = 0.18, BOTE_PX = 5, VUELTA = Math.PI * 2;
  const entre = (azar, a, b) => a + azar() * (b - a);

  // las chispas de UN pop: de 6 a 8, repartidas en círculo desde el centro de la burbuja, sin gravedad; `colores`, los del pop puesto (tarea 708)
  function chispas(cx, cy, azar, colores = COLORES) {
    const n = 6 + Math.min(2, Math.floor(azar() * 3)), giro = azar() * VUELTA, res = [];
    for (let k = 0; k < n; k++) {
      const a = giro + k * VUELTA / n, v = entre(azar, 150, 230);
      res.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: entre(azar, 2.5, 4.5), t: 0, vida: VIDA, g: 0, col: colores[k % colores.length] });
    }
    return res;
  }

  // el confeti de fin de nivel: de 60 a 80 papelitos que caen despacio desde encima de la pantalla, a lo ancho
  function confeti(ancho, azar) {
    const n = 60 + Math.min(20, Math.floor(azar() * 21)), res = [];
    for (let k = 0; k < n; k++) {
      res.push({ x: entre(azar, 0, ancho), y: entre(azar, -160, -10), vx: entre(azar, -60, 60), vy: entre(azar, 120, 320), r: entre(azar, 4, 8), t: 0, vida: entre(azar, 1.6, 2.6), g: 260, col: COLORES[k % COLORES.length] });
    }
    return res;
  }

  // el botecito de la bandeja: cuántos píxeles de diseño baja el tablero a los t segundos del toque (baja y vuelve; fuera de tiempo, 0)
  function bote(t) {
    if (!(t >= 0) || t >= BOTE_DUR) return 0;
    return BOTE_PX * Math.sin(t / BOTE_DUR * Math.PI);
  }

  // el tope de partículas vivas: si hay más, se quedan las más nuevas (las últimas de la lista)
  function recorta(parts, tope = TOPE) {
    return parts.length > tope ? parts.slice(parts.length - tope) : parts;
  }

  // en un mundo píxel (región 3, tarea 618, Pepins eligió «cuadraditos» el 08-12-2026) cada partícula es un cuadrado de la rejilla de
  // PIXEL px que encoge a saltos: dónde va y cuánto mide
  const PIXEL = 4;
  const enRejilla = (v, u) => Math.round(v / u) * u;
  function cuadro(p, u = PIXEL) {
    const f = Math.max(0, 1 - p.t / p.vida), lado = Math.max(u, Math.ceil(p.r * 2 * f / u) * u);
    return { x: enRejilla(p.x - lado / 2, u), y: enRejilla(p.y - lado / 2, u), lado };
  }
  // la onda de un golpe en un mundo píxel: un anillo de cuadrados de 2 píxeles de lado, de radio `r`; a partir de 2/3 de su vida (`k`), a media luz
  function anillo(x, y, r, k, u = PIXEL) {
    const radio = enRejilla(r, u), n = Math.max(16, Math.floor(radio / 2)), puntos = [];
    for (let i = 0; i < n; i++) { const a = i * VUELTA / n; puntos.push({ x: enRejilla(x + Math.cos(a) * radio, u), y: enRejilla(y + Math.sin(a) * radio, u) }); }
    return { lado: 2 * u, luz: k < 2 / 3 ? 1 : 0.5, puntos };
  }

  return Object.freeze({ COLORES, VIDA, TOPE, BOTE_DUR, BOTE_PX, PIXEL, chispas, confeti, bote, recorta, cuadro, anillo });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, el dibujo por código de las 44 piezas de las cositas (tarea #160, ADR 197; revisión
// del 21-11-2026: «cada compañero tiene un ataque diferente»). Copia el estilo cozy del boceto aprobado: solo relleno pastel y un
// brillo blanco, NUNCA contorno. Así cada compañero se distingue ya, sin esperar a los dibujos de Yoshi (img-liso/fx-<pieza>.png),
// que lo sustituyen cuando llegan. Cada pieza construye sus formas en un lienzo centrado (tamaño s) y llama a pinta(color, linea)
// para rellenarlas (linea: el trazo ES la forma, en pastel). Además: los colores y trazos que comparten los estilos (rgb, mezcla,
// rutas de estrella, destello, corazón…), el halo de cada pieza y dónde va su brillo. Lo usa js/comun/ataques/ataques-estilos.js.
'use strict';
const PP_ATAQUE_PIEZAS = (() => {
  const TAU = Math.PI * 2, f = o => Object.freeze(o);
  const lerp = (a, b, k) => a + (b - a) * k;
  function rgb(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return [255, 255, 255];
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mezcla(hex, otro, k) {
    const a = rgb(hex), b = rgb(otro);
    return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join('');
  }
  const rgba = (hex, a) => 'rgba(' + rgb(hex).join(',') + ',' + a + ')';
  function circulo(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
  function elipse(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
  // un polígono con los puntos en unidades de s
  function poli(c, s, puntos) { c.beginPath(); for (const [x, y] of puntos) c.lineTo(x * s, y * s); c.closePath(); }
  function estrellaRuta(c, puntas, fuera, dentro) {
    c.beginPath();
    for (let i = 0; i < puntas * 2; i++) { const r = i % 2 ? dentro : fuera, a = -Math.PI / 2 + i * Math.PI / puntas; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath();
  }
  function destelloRuta(c, s) {
    const q = s * 0.12;
    c.beginPath(); c.moveTo(0, -s);
    c.quadraticCurveTo(q, -q, s, 0); c.quadraticCurveTo(q, q, 0, s); c.quadraticCurveTo(-q, q, -s, 0); c.quadraticCurveTo(-q, -q, 0, -s);
    c.closePath();
  }
  function corazonRuta(c, s) {
    c.beginPath(); c.moveTo(0, s * 0.8);
    c.bezierCurveTo(-s * 1.15, s * 0.05, -s * 0.7, -s * 0.95, 0, -s * 0.38);
    c.bezierCurveTo(s * 0.7, -s * 0.95, s * 1.15, s * 0.05, 0, s * 0.8);
    c.closePath();
  }
  function circulos(c, lista, s) {
    c.beginPath();
    for (const [x, y, r] of lista) { c.moveTo(x * s + r * s, y * s); c.arc(x * s, y * s, r * s, 0, TAU); }
  }
  function copoRuta(c, s) {
    c.lineCap = 'round'; c.lineWidth = s * 0.17; c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, ca = Math.cos(a), sa = Math.sin(a), p = (x, y) => [x * ca - y * sa, x * sa + y * ca];
      c.moveTo(...p(0, 0)); c.lineTo(...p(0, -s * 0.9));
      c.moveTo(...p(0, -s * 0.5)); c.lineTo(...p(-s * 0.24, -s * 0.72));
      c.moveTo(...p(0, -s * 0.5)); c.lineTo(...p(s * 0.24, -s * 0.72));
    }
  }
  // una gota: punta arriba y panza abajo
  function gotaRuta(c, s, k = 1) {
    c.beginPath(); c.moveTo(0, -0.9 * s * k);
    c.quadraticCurveTo(0.65 * s * k, 0, 0.55 * s * k, 0.35 * s * k); c.arc(0, 0.35 * s * k, 0.55 * s * k, 0, Math.PI);
    c.quadraticCurveTo(-0.65 * s * k, 0, 0, -0.9 * s * k); c.closePath();
  }
  function hojaRuta(c, s) {
    c.beginPath(); c.moveTo(0, -0.9 * s); c.quadraticCurveTo(0.75 * s, -0.2 * s, 0, 0.8 * s); c.quadraticCurveTo(-0.75 * s, -0.2 * s, 0, -0.9 * s); c.closePath();
  }
  function trazo(c, s, ancho, puntos) {
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = s * ancho; c.beginPath();
    for (const [x, y] of puntos) c.lineTo(x * s, y * s);
  }
  function hoja(c, s, pinta, relleno, nervio) {
    c.save(); c.rotate(0.5); hojaRuta(c, s); pinta(relleno);
    trazo(c, s, 0.09, [[0, -0.6], [0, 0.65]]); pinta(nervio, true); c.restore();
  }
  function burbuja(c, s, pinta, fuera, dentro) { circulo(c, 0, 0, s * 0.7); pinta(fuera); circulo(c, s * 0.08, s * 0.1, s * 0.5); pinta(dentro); }

  /* ---------- las piezas (las 44 de PP_ATAQUES.piezas y las del motor: destello, corazón, gotita, confeti y burbujita) ---------- */
  const PIEZAS = {
    zanahoria(c, s, pinta) {
      for (const a of [-0.55, 0, 0.55]) { elipse(c, Math.sin(a) * s * 0.3, -s * 0.68, s * 0.15, s * 0.36, a); pinta('#a8eaa6'); }
      c.beginPath(); c.moveTo(-s * 0.44, -s * 0.4); c.quadraticCurveTo(0, -s * 0.66, s * 0.44, -s * 0.4);
      c.quadraticCurveTo(s * 0.3, s * 0.4, s * 0.07, s * 0.95); c.quadraticCurveTo(0, s * 1.05, -s * 0.07, s * 0.95);
      c.quadraticCurveTo(-s * 0.3, s * 0.4, -s * 0.44, -s * 0.4); c.closePath(); pinta('#ffb27c');
    },
    huella(c, s, pinta) {
      elipse(c, 0, s * 0.3, s * 0.46, s * 0.36); pinta('#ffb6d6');
      circulos(c, [[-0.52, -0.18, 0.19], [-0.19, -0.52, 0.19], [0.19, -0.52, 0.19], [0.52, -0.18, 0.19]], s); pinta('#ffc8e0');
    },
    azucar(c, s, pinta) {
      c.beginPath(); c.roundRect(-s * 0.5, -s * 0.5, s, s, s * 0.22); pinta('#ffeaf5');
      c.beginPath(); c.roundRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56, s * 0.12); pinta('#ffcfe6');
    },
    nube(c, s, pinta) { circulos(c, [[-0.45, 0.12, 0.34], [0, -0.14, 0.46], [0.45, 0.12, 0.34], [0, 0.22, 0.36]], s); pinta('#f4faff'); },
    copo(c, s, pinta) { copoRuta(c, s); pinta('#a6dcff', true); circulo(c, 0, 0, s * 0.24); pinta('#e6f6ff'); },
    'cristal-hielo'(c, s, pinta) {
      poli(c, s, [[0, -1], [0.46, -0.22], [0.3, 0.8], [-0.3, 0.8], [-0.46, -0.22]]); pinta('#b8e4ff');
      poli(c, s, [[0, -1], [-0.46, -0.22], [-0.3, 0.8], [0, 0.8]]); pinta('#e2f5ff');
    },
    lupa(c, s, pinta) {
      trazo(c, s, 0.28, [[0.3, 0.3], [0.86, 0.86]]); pinta('#f2b888', true);
      circulo(c, -s * 0.12, -s * 0.12, s * 0.54); pinta('#ffd690');
      circulo(c, -s * 0.12, -s * 0.12, s * 0.4); pinta('#e8f7ff');
    },
    estrellita(c, s, pinta) { estrellaRuta(c, 5, s, s * 0.5); pinta('#ffe27a'); },
    clip(c, s, pinta) {
      c.lineWidth = s * 0.16; c.beginPath(); c.roundRect(-s * 0.32, -s * 0.85, s * 0.64, s * 1.7, s * 0.32); pinta('#a8d4ff', true);
      c.beginPath(); c.roundRect(-s * 0.14, -s * 0.58, s * 0.28, s * 1.1, s * 0.14); pinta('#cfe6ff', true);
    },
    cafe(c, s, pinta) {
      c.lineWidth = s * 0.16; circulo(c, s * 0.5, s * 0.2, s * 0.24); pinta('#f6e2d0', true);
      c.beginPath(); c.roundRect(-s * 0.5, -s * 0.2, s, s * 0.85, s * 0.24); pinta('#f6e2d0');
      elipse(c, 0, -s * 0.2, s * 0.46, s * 0.13); pinta('#d8a880');
      trazo(c, s, 0.1, [[-0.15, -0.45], [-0.05, -0.62], [-0.15, -0.8]]); pinta('#eaf4ff', true);
      trazo(c, s, 0.1, [[0.15, -0.45], [0.25, -0.62], [0.15, -0.8]]); pinta('#eaf4ff', true);
    },
    moneda(c, s, pinta) { circulo(c, 0, 0, s * 0.8); pinta('#ffd66e'); circulo(c, 0, 0, s * 0.56); pinta('#ffe7a6'); estrellaRuta(c, 5, s * 0.3, s * 0.15); pinta('#ffd66e'); },
    llave(c, s, pinta) {
      c.beginPath(); c.roundRect(-s * 0.15, -s * 0.1, s * 1.05, s * 0.22, s * 0.1); pinta('#ffd98a');
      poli(c, s, [[0.55, 0.1], [0.72, 0.1], [0.72, 0.4], [0.55, 0.4]]); pinta('#ffd98a');
      circulo(c, -s * 0.45, 0, s * 0.42); pinta('#ffd98a'); circulo(c, -s * 0.45, 0, s * 0.2); pinta('#fff3cf');
    },
    billete(c, s, pinta) {
      c.save(); c.rotate(-0.2); c.beginPath(); c.roundRect(-s * 0.9, -s * 0.52, s * 1.8, s * 1.04, s * 0.16); pinta('#b4e6ac');
      c.beginPath(); c.roundRect(-s * 0.7, -s * 0.34, s * 1.4, s * 0.68, s * 0.1); pinta('#d4f4cc');
      circulo(c, 0, 0, s * 0.24); pinta('#b4e6ac'); c.restore();
    },
    corbata(c, s, pinta) {
      poli(c, s, [[-0.2, -0.55], [0.2, -0.55], [0.36, 0.55], [0, 0.95], [-0.36, 0.55]]); pinta('#a6b8ec');
      poli(c, s, [[-0.3, -0.9], [0.3, -0.9], [0.2, -0.5], [-0.2, -0.5]]); pinta('#8ea4e4');
      poli(c, s, [[-0.06, -0.3], [0.1, -0.3], [0.22, 0.45], [0.1, 0.55]]); pinta('#c4d2f6');
    },
    'burbuja-rosa'(c, s, pinta) { burbuja(c, s, pinta, '#ffc0dc', '#ffe2ef'); },
    burbuja(c, s, pinta) { burbuja(c, s, pinta, '#b8e2ff', '#e4f5ff'); },
    concha(c, s, pinta) {
      c.beginPath(); c.moveTo(0, s * 0.7); c.arc(0, s * 0.15, s * 0.85, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); pinta('#ffc2d6');
      for (const a of [-0.55, -0.2, 0.2, 0.55]) { trazo(c, s, 0.08, [[0, 0.6], [Math.sin(a) * 0.75, 0.15 - Math.cos(a) * 0.75]]); pinta('#ffe2ec', true); }
      c.beginPath(); c.roundRect(-s * 0.25, s * 0.55, s * 0.5, s * 0.3, s * 0.1); pinta('#ffb0c8');
    },
    perla(c, s, pinta) { circulo(c, 0, 0, s * 0.62); pinta('#fff0f6'); circulo(c, s * 0.1, s * 0.12, s * 0.42); pinta('#fffafc'); },
    gota(c, s, pinta) { gotaRuta(c, s); pinta('#a8d8ff'); gotaRuta(c, s, 0.55); pinta('#d6eeff'); },
    arcoiris(c, s, pinta) {
      c.lineCap = 'round'; c.lineWidth = s * 0.2;
      ['#ffb0c8', '#ffe08a', '#b8ecc0', '#bcdcff'].forEach((col, i) => { c.beginPath(); c.arc(0, s * 0.4, s * (0.88 - i * 0.2), Math.PI, TAU); pinta(col, true); });
      circulos(c, [[-0.68, 0.45, 0.22], [-0.42, 0.5, 0.2], [0.68, 0.45, 0.22], [0.42, 0.5, 0.2]], s); pinta('#ffffff');
    },
    'polvo-hada'(c, s, pinta) {
      for (const [x, y, k, col] of [[-0.35, -0.3, 0.55, '#e8f7a8'], [0.4, -0.05, 0.42, '#c8f0b8'], [-0.1, 0.45, 0.36, '#fff0a0']]) {
        c.save(); c.translate(x * s, y * s); destelloRuta(c, s * k); pinta(col); c.restore();
      }
      circulos(c, [[0.45, -0.6, 0.08], [0.3, 0.6, 0.07], [-0.65, 0.25, 0.07]], s); pinta('#ffffff');
    },
    flor(c, s, pinta) {
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; elipse(c, Math.sin(a) * s * 0.48, -Math.cos(a) * s * 0.48, s * 0.28, s * 0.4, a); pinta('#fff6fb'); }
      circulo(c, 0, 0, s * 0.3); pinta('#ffe08a');
    },
    cascabel(c, s, pinta) {
      circulo(c, 0, s * 0.15, s * 0.64); pinta('#ffd66e');
      c.beginPath(); c.roundRect(-s * 0.5, s * 0.15, s, s * 0.12, s * 0.06); pinta('#ffe8a8');
      circulo(c, 0, s * 0.5, s * 0.1); pinta('#f4c460');
      elipse(c, -s * 0.28, -s * 0.6, s * 0.28, s * 0.16, 0.4); pinta('#ffa0b4'); elipse(c, s * 0.28, -s * 0.6, s * 0.28, s * 0.16, -0.4); pinta('#ffa0b4');
    },
    estrella(c, s, pinta) { c.lineJoin = 'round'; c.lineWidth = s * 0.2; estrellaRuta(c, 5, s * 0.9, s * 0.48); pinta('#ffe27a', true); pinta('#ffe27a'); estrellaRuta(c, 5, s * 0.5, s * 0.26); pinta('#fff2b4'); },
    planeta(c, s, pinta) {
      circulo(c, 0, 0, s * 0.52); pinta('#d4c0ff');
      elipse(c, 0, -s * 0.12, s * 0.38, s * 0.12, -0.3); pinta('#e6daff');
      c.lineWidth = s * 0.14; elipse(c, 0, 0, s * 0.92, s * 0.26, -0.3); pinta('#ffd0ea', true);
    },
    bellota(c, s, pinta) {
      elipse(c, 0, s * 0.2, s * 0.42, s * 0.55); pinta('#f2b886');
      elipse(c, 0, -s * 0.3, s * 0.56, s * 0.3); pinta('#d8aa7c');
      trazo(c, s, 0.12, [[0, -0.55], [0.08, -0.8]]); pinta('#d8aa7c', true);
    },
    'hoja-otono'(c, s, pinta) { hoja(c, s, pinta, '#ffb070', '#ffd6a8'); },
    hoja(c, s, pinta) { hoja(c, s, pinta, '#a8e8a0', '#d6f6ce'); },
    astilla(c, s, pinta) {
      c.save(); c.rotate(0.7); poli(c, s, [[-0.18, -0.9], [0.2, -0.75], [0.16, 0.9], [-0.2, 0.7]]); pinta('#ecc89c');
      trazo(c, s, 0.07, [[0, -0.6], [0.02, 0.6]]); pinta('#f8e0c4', true); c.restore();
    },
    mandarina(c, s, pinta) {
      circulo(c, 0, s * 0.1, s * 0.68); pinta('#ffb870'); circulo(c, -s * 0.05, s * 0.15, s * 0.5); pinta('#ffc88e');
      elipse(c, s * 0.22, -s * 0.62, s * 0.26, s * 0.12, -0.5); pinta('#a8e8a0');
    },
    pez(c, s, pinta) {
      poli(c, s, [[0.35, 0], [0.9, -0.42], [0.9, 0.42]]); pinta('#c2dcff');
      elipse(c, -s * 0.12, 0, s * 0.6, s * 0.4); pinta('#a6cfff');
      circulo(c, -s * 0.4, -s * 0.06, s * 0.1); pinta('#ffffff');
    },
    pluma(c, s, pinta) {
      c.save(); c.rotate(0.6); elipse(c, 0, -s * 0.1, s * 0.32, s * 0.78); pinta('#fff0a6');
      trazo(c, s, 0.08, [[0, -0.7], [0, 0.95]]); pinta('#ffe07a', true); c.restore();
    },
    miel(c, s, pinta) { gotaRuta(c, s); pinta('#ffd060'); gotaRuta(c, s, 0.55); pinta('#ffe6a0'); },
    ticket(c, s, pinta) {
      c.save(); c.rotate(-0.25); c.beginPath(); c.roundRect(-s * 0.85, -s * 0.48, s * 1.7, s * 0.96, s * 0.14); pinta('#ffb8b8');
      c.beginPath(); c.roundRect(-s * 0.85, -s * 0.12, s * 1.7, s * 0.24, 0); pinta('#fff4f4');
      circulos(c, [[0.45, -0.48, 0.1], [0.45, 0.48, 0.1]], s); pinta('#ffe0e0'); c.restore();
    },
    luz(c, s, pinta) { circulo(c, 0, 0, s * 0.62); pinta('#ecffa8'); circulo(c, 0, 0, s * 0.38); pinta('#fdffe0'); },
    manzana(c, s, pinta) {
      circulos(c, [[-0.24, 0.12, 0.5], [0.24, 0.12, 0.5]], s); pinta('#ff9e9e');
      trazo(c, s, 0.1, [[0, -0.3], [0.05, -0.65]]); pinta('#d8aa7c', true);
      elipse(c, s * 0.28, -s * 0.55, s * 0.24, s * 0.11, -0.5); pinta('#a8e8a0');
    },
    tinta(c, s, pinta) {
      circulos(c, [[0, 0, 0.55], [-0.4, -0.3, 0.3], [0.45, -0.25, 0.28], [0.35, 0.42, 0.3], [-0.38, 0.38, 0.26]], s); pinta('#d4b4f2');
      circulos(c, [[-0.8, -0.65, 0.1], [0.82, 0.1, 0.09], [-0.1, 0.88, 0.08]], s); pinta('#d4b4f2');
    },
    pua(c, s, pinta) {
      c.save(); c.rotate(0.6); poli(c, s, [[0, -1], [0.17, 0.85], [-0.17, 0.85]]); pinta('#dcb48e');
      poli(c, s, [[0, -1], [0, 0.85], [-0.17, 0.85]]); pinta('#ecd0b0'); c.restore();
    },
    shuriken(c, s, pinta) { c.lineJoin = 'round'; c.lineWidth = s * 0.14; estrellaRuta(c, 4, s * 0.9, s * 0.3); pinta('#c8cedc', true); pinta('#c8cedc'); circulo(c, 0, 0, s * 0.16); pinta('#eef0f6'); },
    humo(c, s, pinta) { circulos(c, [[-0.4, 0.2, 0.36], [0.1, -0.1, 0.45], [0.48, 0.25, 0.3], [0, 0.4, 0.3]], s); pinta('#e6e6f0'); },
    alga(c, s, pinta) {
      c.lineCap = 'round'; c.lineWidth = s * 0.24; c.beginPath(); c.moveTo(0, s * 0.9);
      c.bezierCurveTo(s * 0.5, s * 0.4, -s * 0.5, -s * 0.2, s * 0.1, -s * 0.9); pinta('#a8e8b4', true);
      c.lineWidth = s * 0.08; pinta('#d4f6da', true);
    },
    bambu(c, s, pinta) {
      c.beginPath(); c.roundRect(-s * 0.22, -s * 0.9, s * 0.44, s * 1.8, s * 0.16); pinta('#b8e8a0');
      for (const y of [-0.3, 0.3]) { c.beginPath(); c.roundRect(-s * 0.26, y * s - s * 0.06, s * 0.52, s * 0.12, s * 0.06); pinta('#d8f4c6'); }
      elipse(c, s * 0.45, -s * 0.5, s * 0.3, s * 0.12, -0.6); pinta('#a0e090');
    },
    tuerca(c, s, pinta) {
      poli(c, s, [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * TAU / 6) * 0.78, Math.sin(i * TAU / 6) * 0.78])); pinta('#d6dae8');
      circulo(c, 0, 0, s * 0.32); pinta('#f4f6fb');
    },
    'chispa-electrica'(c, s, pinta) { poli(c, s, [[0.15, -0.95], [-0.45, 0.1], [-0.02, 0.1], [-0.2, 0.95], [0.48, -0.15], [0.05, -0.15]]); pinta('#fff08a'); },
    destello(c, s, pinta) { destelloRuta(c, s); pinta('#fff4b8'); },
    corazon(c, s, pinta) { corazonRuta(c, s); pinta('#ffa6cc'); },
    gotita(c, s, pinta, color) { circulo(c, 0, 0, s * 0.55); pinta(color); },
    confeti(c, s, pinta, color) { c.beginPath(); c.roundRect(-s * 0.3, -s * 0.55, s * 0.6, s * 1.1, s * 0.22); pinta(color); },
    burbujita(c, s, pinta, color) {
      circulo(c, 0, 0, s * 0.62); pinta(color);
      circulo(c, s * 0.08, s * 0.1, s * 0.44); pinta(mezcla(color, '#ffffff', 0.45));
    },
  };
  // el halo de cada pieza (si no lo tiene, el color de la estela en pastel)
  const HALO = f({
    zanahoria: '#ffd0a6', huella: '#ffc6e0', azucar: '#ffbfe0', nube: '#b9ddff', copo: '#bfe6ff', 'cristal-hielo': '#bfe6ff', lupa: '#ffe0a0',
    estrellita: '#fff0a0', destello: '#fff2b0', corazon: '#ffc2dc', clip: '#bfe0ff', cafe: '#f2d4b8', moneda: '#ffe48a', llave: '#ffe08a',
    billete: '#c8f0bc', corbata: '#c4d0f8', 'burbuja-rosa': '#ffc8e2', burbuja: '#c4e6ff', concha: '#ffd0e0', perla: '#ffe8f4', gota: '#bfe2ff',
    arcoiris: '#ffe6f2', 'polvo-hada': '#e4f8b0', flor: '#fff0c0', cascabel: '#ffe08a', estrella: '#fff0a0', planeta: '#e4d6ff', bellota: '#f8d2aa',
    'hoja-otono': '#ffd0a0', astilla: '#f4dcbc', mandarina: '#ffd2a0', pez: '#c8e0ff', pluma: '#fff4b8', miel: '#ffe08a', hoja: '#c8f2c0',
    ticket: '#ffcccc', luz: '#f4ffb0', manzana: '#ffc4c4', tinta: '#e4ccff', pua: '#f0d4b4', shuriken: '#dde2ee', humo: '#eeeef6', alga: '#c4f2cc',
    bambu: '#ccf0b8', tuerca: '#e4e8f2', 'chispa-electrica': '#fff4a0',
  });
  // dónde va el brillo blanco de cada pieza ([x, y, radio] en unidades de s)
  const BRILLO = f({
    zanahoria: [-0.2, -0.26, 0.1], huella: [-0.16, 0.16, 0.09], azucar: [-0.26, -0.26, 0.1], nube: [-0.14, -0.3, 0.11],
    'cristal-hielo': [-0.15, -0.45, 0.08], lupa: [-0.3, -0.3, 0.1], estrellita: [-0.16, -0.18, 0.1], corazon: [-0.32, -0.3, 0.12],
    gotita: [-0.18, -0.18, 0.13], burbujita: [-0.22, -0.24, 0.13], copo: [-0.06, -0.06, 0.08], moneda: [-0.3, -0.32, 0.12],
    'burbuja-rosa': [-0.26, -0.28, 0.14], burbuja: [-0.26, -0.28, 0.14], perla: [-0.2, -0.22, 0.14], gota: [-0.18, 0.1, 0.1],
    cascabel: [-0.24, -0.08, 0.12], estrella: [-0.15, -0.2, 0.1], planeta: [-0.2, -0.24, 0.1], bellota: [-0.16, 0.05, 0.1],
    mandarina: [-0.25, -0.15, 0.12], pez: [-0.2, -0.18, 0.1], miel: [-0.18, 0.1, 0.1], luz: [-0.2, -0.2, 0.13], manzana: [-0.38, -0.08, 0.12],
    tinta: [-0.18, -0.2, 0.1], cafe: [-0.3, 0.1, 0.1], billete: [-0.55, -0.3, 0.08], concha: [-0.3, -0.25, 0.1], tuerca: [-0.35, -0.35, 0.08],
  });
  return f({ PIEZAS: f(PIEZAS), HALO, BRILLO, rgb, mezcla, rgba, circulo, elipse, destelloRuta });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, los dos estilos cozy de dibujo (tarea #160, ADR 197, revisión de Pepins del 21-11-2026:
// «el reborde negro rompe la magia»). Nada lleva contorno oscuro. Cada compañero pinta siempre en su estilo (PP_ATAQUE.de):
// · 'hada' (brillo de hada): halo pastel, resplandor blanco suave, destellitos de cuatro puntas, polvo que titila y corazoncitos.
// · 'acuarela': piezas translúcidas con el color corrido a los bordes y el centro claro, manchas de aguada que se secan despacio.
// Las piezas son sprites cacheados por estilo|pieza|color: el dibujo de Yoshi (img-liso/fx-<pieza>.png) con el halo del estilo
// si ya llegó; si no, su dibujo por código (js/comun/ataques/ataques-piezas.js, las 44) y, si la pieza no tiene dibujo, una burbujita del color
// de la estela. Copia el boceto aprobado (boceto https://claude.ai/artifact/3VYoR6TzMupFhxK5yHwvnn). Los golpes están en
// js/comun/ataques/ataques-golpes.js y los aros de luz, sin sombra en vivo, en js/comun/ataques/ataques-luces.js. Lo usa js/comun/ataques/ataques-fx.js; solo se llama con el flag 'ataques-companeros' abierto.
'use strict';
const PP_ATAQUE_ESTILO = (() => {
  const E = 1.7;                                  // E: píxeles del juego por píxel del boceto
  const SPR = { lado: 128, s: 36 };               // cada sprite: un lienzo de 128 con la pieza de tamaño 36
  const DESVANECE = Object.freeze({ hada: 1.6, acuarela: 0.9 });   // lo que se apaga por segundo un punto de la estela
  const { PIEZAS, HALO, BRILLO, mezcla, rgba, circulo, elipse, destelloRuta } = PP_ATAQUE_PIEZAS;
  const limita = v => Math.max(0, Math.min(1, v));
  const pastel = col => mezcla(col, '#ffffff', 0.3);   // el color de la estela, aclarado para que sea cozy
  const azar = (a, b) => a + Math.random() * (b - a);  // solo para la textura de los sprites (se pintan una vez)

  /* ---------- los dibujos de Yoshi ---------- */
  const imgs = {};   // pieza → Image cargada, null mientras llega, false si no existe
  // la imagen de una pieza de las cositas si ya llegó; la pide la primera vez (las pinta Yoshi)
  function imagen(pieza) {
    if (!(pieza in PP_ATAQUES.piezas)) return null;
    if (pieza in imgs) return imgs[pieza] || null;
    imgs[pieza] = null;
    const im = new Image();
    im.onload = () => { imgs[pieza] = im; };
    im.onerror = () => { imgs[pieza] = false; };
    im.src = ppDibujoRuta('fx-' + pieza);   // con su huella o su ?v= (ADR 276)
    return null;
  }

  /* ---------- sprites de cada estilo (se pintan una vez y se reutilizan) ---------- */
  const almacen = new Map();
  function lienzo(clave, pinta) {
    let cv = almacen.get(clave);
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.width = cv.height = SPR.lado;
    const c = cv.getContext('2d');
    c.translate(SPR.lado / 2, SPR.lado / 2);
    pinta(c);
    almacen.set(clave, cv);
    return cv;
  }
  function brilloPieza(c, nombre, s, alfa) {
    const b = BRILLO[nombre]; if (!b) return;
    c.fillStyle = 'rgba(255,255,255,' + alfa + ')';
    elipse(c, b[0] * s, b[1] * s, b[2] * s * 1.25, b[2] * s * 0.85, -0.6); c.fill();
  }
  const rellenoPlano = c => (col, linea) => { if (linea) { c.strokeStyle = col; c.stroke(); } else { c.fillStyle = col; c.fill(); } };
  // la pieza en sí: el dibujo de Yoshi o el de código, con el relleno que diga el estilo
  function pieza(c, d, pinta) {
    if (d.im) c.drawImage(d.im, -SPR.s, -SPR.s, SPR.s * 2, SPR.s * 2); else PIEZAS[d.nombre](c, SPR.s, pinta, d.color);
  }
  function spriteHada(c, d) {
    const s = SPR.s, halo = HALO[d.nombre] || mezcla(d.color, '#ffffff', 0.3);
    const g = c.createRadialGradient(0, 0, s * 0.15, 0, 0, s * 1.65);
    g.addColorStop(0, rgba(halo, 0.75)); g.addColorStop(0.45, rgba(halo, 0.3)); g.addColorStop(1, rgba(halo, 0));
    c.fillStyle = g; circulo(c, 0, 0, s * 1.65); c.fill();
    c.save(); c.shadowColor = 'rgba(255,255,255,1)'; c.shadowBlur = 12; pieza(c, d, rellenoPlano(c)); c.restore();
    brilloPieza(c, d.nombre, s, 0.95);
    if (d.nombre === 'destello' || d.nombre === 'confeti') return;
    c.save(); c.translate(s * 0.66, -s * 0.66); destelloRuta(c, s * 0.28);
    c.shadowColor = '#ffffff'; c.shadowBlur = 6; c.fillStyle = '#ffffff'; c.fill(); c.restore();
  }
  function spriteAcuarela(c, d) {
    const s = SPR.s, halo = HALO[d.nombre] || d.color;
    for (const [x, y, r] of [[-0.3, 0.2, 0.75], [0.35, -0.1, 0.7], [0.05, 0.35, 0.6]]) { c.fillStyle = rgba(halo, 0.16); circulo(c, x * s, y * s, r * s); c.fill(); }
    c.save(); c.globalAlpha = 0.72;
    if (d.im) { c.shadowColor = rgba(halo, 0.9); c.shadowBlur = 8; }
    pieza(c, d, (col, linea) => {
      c.shadowColor = rgba(col, 0.9); c.shadowBlur = 8;
      if (linea) { c.strokeStyle = col; c.stroke(); } else { c.fillStyle = col; c.fill(); c.fill(); }
    });
    c.restore();
    // el pigmento se acumula en los bordes y el centro queda claro
    c.save(); c.globalCompositeOperation = 'source-atop';
    const g = c.createRadialGradient(-s * 0.15, -s * 0.2, s * 0.05, 0, 0, s * 1.05);
    g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-64, -64, 128, 128);
    for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,255,255,' + azar(0.12, 0.32).toFixed(2) + ')'; circulo(c, azar(-s, s), azar(-s, s), azar(1.5, 4)); c.fill(); }
    c.restore();
    brilloPieza(c, d.nombre, s, 0.6);
  }
  // el sprite de una pieza en un estilo: el dibujo de Yoshi si llegó, el de código si lo hay, y si no una burbujita de `color`
  // (el color ya en pastel: lo aclara quien llama)
  function sprite(estilo, nombre, color) {
    const im = imagen(nombre), dibujo = im || PIEZAS[nombre] ? nombre : 'burbujita';
    const d = { nombre: dibujo, im, color };
    return lienzo(estilo + '|' + nombre + '|' + color + (im ? '|i' : ''), c => (estilo === 'acuarela' ? spriteAcuarela : spriteHada)(c, d));
  }
  // mancha suave: en hada un punto de luz; en acuarela una aguada de bordes difusos
  function manchaHada(c, color) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 60);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.22, rgba(mezcla(color, '#ffffff', 0.4), 0.85));
    g.addColorStop(0.55, rgba(color, 0.35)); g.addColorStop(1, rgba(color, 0));
    c.fillStyle = g; circulo(c, 0, 0, 60); c.fill();
  }
  function manchaAcuarela(c, color) {
    c.shadowColor = rgba(color, 0.8); c.shadowBlur = 14;
    for (let i = 0; i < 6; i++) { c.fillStyle = rgba(color, 0.3); circulo(c, azar(-14, 14), azar(-14, 14), azar(18, 30)); c.fill(); }
    c.shadowBlur = 0; c.globalCompositeOperation = 'source-atop';
    const g = c.createRadialGradient(-6, -8, 2, 0, 0, 46);
    g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-64, -64, 128, 128);
  }
  const mancha = (estilo, color) => lienzo(estilo + '|mancha|' + color, c => (estilo === 'acuarela' ? manchaAcuarela : manchaHada)(c, color));
  // pon: dibuja un sprite centrado; tam es el tamaño de la pieza (sx: aplastado de lado, para el confeti que gira)
  function pon(c, spr, x, y, tam, rot, alfa, sx) {
    const lado = SPR.lado * tam / SPR.s;
    if (lado < 0.5 || alfa <= 0) return;
    c.save(); c.globalAlpha = limita(alfa); c.translate(x, y);
    if (rot) c.rotate(rot);
    if (sx !== undefined) c.scale(sx, 1);
    c.drawImage(spr, -lado / 2, -lado / 2, lado, lado);
    c.restore();
  }
  /* ---------- la estela y las cositas ---------- */
  function pintaPunto(c, q) {
    const spr = mancha(q.estilo, q.col), N = PP_ATAQUE.FIESTA;
    if (q.estilo === 'acuarela') pon(c, spr, q.x, q.y, 11 * E * (0.7 + 0.3 * q.v) * N.estela, q.rot, 0.3 * Math.min(1, q.v * 1.5));
    else pon(c, spr, q.x, q.y, 10 * E * (0.4 + 0.6 * q.v) * N.estela, 0, 0.6 * q.v);
  }
  // el polvo titila: en hada destellitos; en acuarela gotitas de color y algún brillito
  function pintaPolvo(c, p) {
    const tw = 0.5 + 0.5 * Math.sin((p.max - p.vida) * 16 + p.fase), fuera = Math.min(1, p.vida / 0.5);
    if (p.estilo !== 'acuarela') return pon(c, sprite('hada', 'destello', p.color), p.x, p.y, p.s * (0.55 + 0.45 * tw), 0, fuera * (0.35 + 0.65 * tw));
    if (p.fase < 1.2) return pon(c, sprite('acuarela', 'destello', p.color), p.x, p.y, p.s * 0.8 * (0.6 + 0.4 * tw), 0, fuera * (0.3 + 0.5 * tw));
    const col = mezcla(pastel(p.color), PP_ATAQUE.CONFETI[Math.floor(p.fase) % PP_ATAQUE.CONFETI.length], 0.4);
    return pon(c, sprite('acuarela', 'gotita', col), p.x, p.y, p.s * 1.3, 0, fuera * 0.75);
  }
  function pintaCosita(c, p) {
    if (p.pieza === 'polvo') return pintaPolvo(c, p);
    const edad = p.max - p.vida, ent = Math.min(1, edad / 0.15), fuera = Math.min(1, p.vida / 0.5);
    const sx = p.pieza === 'confeti' ? 0.25 + 0.75 * Math.abs(Math.cos(edad * 7 + p.fase)) : undefined;
    const col = p.pieza === 'confeti' ? p.color : pastel(p.color);   // el confeti ya viene en pastel
    return pon(c, sprite(p.estilo, p.pieza, col), p.x, p.y, p.s * (0.5 + 0.5 * ent), p.rot, fuera, sx);
  }

  return Object.freeze({ DESVANECE, pastel, mezcla, sprite, mancha, pon, pintaPunto, pintaCosita });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, las luces sin sombra en vivo (tarea 454 del tablero; propuesta B de
// docs/pop/RENDIMIENTO-MOVIL.md). El resplandor de los aros de luz, las chispas de los fuegos, los pétalos de escarcha y las
// pompas de jabón se pintaban con shadowBlur en cada fotograma, que en un móvil es lo más caro del lienzo. Aquí van sin sombra en
// vivo: los aros con un degradado guardado (sirve a cualquier tamaño y no se emborrona, y su resplandor mide lo mismo que la
// sombra de antes), las chispas con su trazo en tres pasadas, y los pétalos y las pompas como dibujos hechos una vez y estirados
// (su resplandor crece con su tamaño: casi igual que antes en el tamaño de siempre). Lo usan js/comun/ataques/ataques-golpes.js y js/comun/ataques/ataques-fx.js; solo con el flag 'ataques-companeros' abierto.
'use strict';
const PP_ATAQUE_LUCES = (() => {
  const TAU = Math.PI * 2;
  const { mezcla, rgba } = PP_ATAQUE_PIEZAS;
  const almacen = new Map();
  const guarda = (clave, crea) => { let v = almacen.get(clave); if (!v) { v = crea(); almacen.set(clave, v); } return v; };
  // un dibujo de `ancho`×`alto` pintado una sola vez
  function lienzo(clave, ancho, alto, pinta) {
    return guarda(clave, () => {
      const cv = document.createElement('canvas');
      cv.width = ancho; cv.height = alto;
      pinta(cv.getContext('2d'));
      return cv;
    });
  }

  /* ---------- el aro de luz: degradado guardado en unidades de radio 1 ---------- */
  // el resplandor de cada estilo (lo que antes era la sombra): en hada blanco; en acuarela de su color
  const RESPLANDOR = Object.freeze({ hada: Object.freeze({ blur: 12, pico: 0.5 }), acuarela: Object.freeze({ blur: 9, pico: 0.4 }) });
  // el grosor y el resplandor relativos al radio, en escalones (pocos degradados distintos para todos los tamaños)
  const escalonG = q => Math.pow(2, Math.round(Math.log2(Math.max(0.02, Math.min(2, q))) * 3) / 3);
  const escalonB = q => Math.pow(2, Math.round(Math.log2(Math.max(0.05, Math.min(8, q))) * 4) / 4);
  // de dónde a dónde llega el resplandor (radio 1): desde dentro de la banda hasta fuera, con `qg` el grosor y `qb` el resplandor
  function anillo(qg, qb) {
    const a = Math.max(0, 1 - qg / 2 - qb), z = 1 + qg / 2 + qb;
    return { a, z, t: x => (x - a) / (z - a) };
  }
  function degradado(c, estilo, color, qg, qb) {
    return guarda('aro|' + estilo + '|' + color + '|' + qg + '|' + qb, () => {
      const R = RESPLANDOR[estilo] || RESPLANDOR.hada, base = estilo === 'acuarela' ? color : '#ffffff', { a, z, t } = anillo(qg, qb);
      const g = c.createRadialGradient(0, 0, a, 0, 0, z), b0 = 1 - qg / 2, b1 = 1 + qg / 2;
      for (const [x, k] of [[a, 0], [(a + b0) / 2, 0.3], [b0, 1], [b1, 1], [(b1 + z) / 2, 0.3], [z, 0]]) g.addColorStop(Math.max(0, Math.min(1, t(x))), rgba(base, R.pico * k));
      return g;
    });
  }
  // un aro de luz de radio r: el resplandor (degradado) y, encima, sus trazos nítidos. En hada doble (su color y blanco); en
  // acuarela ancho y aguado
  function aro(c, estilo, r, color, grosor) {
    if (!(r > 0) || !(grosor > 0)) return;
    const acu = estilo === 'acuarela', R = RESPLANDOR[estilo] || RESPLANDOR.hada, ancho = acu ? grosor * 1.6 : grosor;
    const qg = escalonG(ancho / r), qb = escalonB(R.blur / r), { a, z } = anillo(qg, qb);
    c.save(); c.scale(r, r);
    c.fillStyle = degradado(c, estilo, color, qg, qb);
    c.beginPath(); c.arc(0, 0, z, 0, TAU); c.arc(0, 0, a, 0, TAU, true); c.fill();
    c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU);
    if (acu) {
      c.lineWidth = grosor * 1.6; c.strokeStyle = rgba(color, 0.42); c.stroke();
      c.lineWidth = grosor * 0.7; c.strokeStyle = rgba(color, 0.35); c.stroke();
    } else {
      c.lineWidth = grosor; c.strokeStyle = mezcla(color, '#ffffff', 0.35); c.stroke();
      c.lineWidth = grosor * 0.4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
    }
    c.restore();
  }

  /* ---------- la chispa de los fuegos: el trazo con su resplandor en tres pasadas, sin sombra ---------- */
  // una chispa de (x0, y0) a (x1, y1) de `ancho` de grosor (sin contorno: el trazo es la luz); el resplandor mide lo mismo que la
  // sombra de antes (8 en hada, 6 en acuarela) a cualquier largo
  function rayita(c, estilo, x0, y0, x1, y1, ancho, col) {
    if (!(ancho > 0) || (x0 === x1 && y0 === y1)) return;
    const acu = estilo === 'acuarela', luz = acu ? col : '#ffffff', blur = acu ? 6 : 8;
    c.save(); c.lineCap = 'round';
    if (acu) c.globalAlpha *= 0.7;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
    c.lineWidth = ancho + blur; c.strokeStyle = rgba(luz, 0.18); c.stroke();
    c.lineWidth = ancho + blur / 2; c.strokeStyle = rgba(luz, 0.32); c.stroke();
    c.lineWidth = ancho; c.strokeStyle = acu ? col : mezcla(col, '#ffffff', 0.2); c.stroke();
    c.restore();
  }

  /* ---------- el pétalo de escarcha: ya pintado, apuntando hacia arriba desde el centro ---------- */
  const PETALO = Object.freeze({ largo: 96, margen: 40 });
  function petaloDe(estilo) {
    const L = PETALO.largo, M = PETALO.margen;
    return lienzo('petalo|' + estilo, Math.ceil(L * 0.4) + 2 * M, L + 2 * M, c => {
      c.translate(Math.ceil(L * 0.4) / 2 + M, L + M);
      c.beginPath(); c.moveTo(0, -L * 0.06); c.lineTo(L * 0.2, -L * 0.55); c.lineTo(0, -L); c.lineTo(-L * 0.2, -L * 0.55); c.closePath();
      if (estilo === 'acuarela') { c.shadowColor = 'rgba(143,208,255,.9)'; c.shadowBlur = 26; c.fillStyle = 'rgba(159,214,255,.45)'; c.fill(); c.fill(); return; }
      const lg = c.createLinearGradient(0, 0, 0, -L);
      lg.addColorStop(0, '#bfe6ff'); lg.addColorStop(1, '#ffffff');
      c.shadowColor = '#ffffff'; c.shadowBlur = 32; c.fillStyle = lg; c.fill();
    });
  }
  // un pétalo de `L` de largo que sale del centro hacia arriba (quien llama lo gira)
  function petalo(c, estilo, L) {
    if (!(L > 0)) return;
    const spr = petaloDe(estilo), k = L / PETALO.largo;
    c.save(); c.scale(k, k); c.drawImage(spr, -spr.width / 2, -(PETALO.largo + PETALO.margen)); c.restore();
  }

  /* ---------- la pompa de jabón irisada (en acuarela, más translúcida y con el borde corrido) ---------- */
  const POMPA = Object.freeze({ r: 64, margen: 12 });
  function pompaDe(estilo) {
    const R = POMPA.r, lado = 2 * (R + POMPA.margen);
    return lienzo('pompa|' + estilo, lado, lado, c => {
      const acu = estilo === 'acuarela', k = acu ? 0.75 : 1;
      c.translate(lado / 2, lado / 2);
      const gr = c.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
      gr.addColorStop(0, 'rgba(255,255,255,' + 0.08 * k + ')'); gr.addColorStop(0.72, 'rgba(200,232,255,' + 0.2 * k + ')');
      gr.addColorStop(0.86, 'rgba(255,180,228,' + 0.6 * k + ')'); gr.addColorStop(1, 'rgba(170,240,255,' + 0.85 * k + ')');
      c.fillStyle = gr;
      if (acu) { c.shadowColor = 'rgba(200,180,255,.8)'; c.shadowBlur = 10; }
      c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath(); c.ellipse(-R * 0.38, -R * 0.4, R * 0.22, R * 0.12, -0.7, 0, TAU); c.fill();
    });
  }
  function pompa(c, estilo, x, y, r, alfa) {
    if (!(r > 0) || alfa <= 0) return;
    const spr = pompaDe(estilo), lado = spr.width * r / POMPA.r;
    c.save(); c.globalAlpha *= alfa; c.drawImage(spr, x - lado / 2, y - lado / 2, lado, lado); c.restore();
  }
  return Object.freeze({ RESPLANDOR, escalonG, escalonB, anillo, aro, rayita, petalo, pompa });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, el dibujo de los golpes (tarea #160, ADR 197; revisión del 21-11-2026: cada compañero
// golpea a su manera y SIEMPRE con sus cositas). Al llegar a la burbuja: el fondo del estilo (resplandor en hada, manchón de
// aguada en acuarela), un aro de luz por onda y el dibujo propio de su golpe (PP_ATAQUE.EXTRA): flor de burbujitas, escarcha,
// brillo, ola con perlita, fuegos artificiales pastel, pompas de jabón, tinta pastel en remolino, chaparrón o corro de cositas.
// Todo cozy y sin contorno, en los dos estilos (los sprites y manchas de js/comun/ataques/ataques-estilos.js; los aros, chispas, pétalos y
// pompas, ya pintados y sin sombra en vivo, de js/comun/ataques/ataques-luces.js). Se dibujan en las unidades del
// boceto (320 de ancho) escaladas por E. Lo usa js/comun/ataques/ataques-fx.js; solo con el flag 'ataques-companeros' abierto.
'use strict';
const PP_ATAQUE_GOLPES = (() => {
  const TAU = Math.PI * 2, E = 1.7;
  const ES = PP_ATAQUE_ESTILO, { sprite, mancha, pon, mezcla } = ES, LUZ = PP_ATAQUE_LUCES;
  const aroDeLuz = (c, estilo, r, color, grosor) => LUZ.aro(c, estilo, r, color, grosor);
  const lerp = (a, b, k) => a + (b - a) * k;
  const sube = k => 1 - Math.pow(1 - k, 3);
  const apaga = (u, desde) => (u < desde ? 1 : 1 - (u - desde) / (1 - desde));   // entero hasta `desde` y luego se apaga
  const confeti = i => PP_ATAQUE.CONFETI[i % PP_ATAQUE.CONFETI.length];
  // la cosita i-ésima del compañero, en su estilo
  const cosa = (g, i) => sprite(g.estilo, g.piezas[i % g.piezas.length], g.col);

  // una pompa de jabón irisada y una chispa de los fuegos (ya pintadas: js/comun/ataques/ataques-luces.js)
  const pompa = (c, g, x, y, r, a) => LUZ.pompa(c, g.estilo, x, y, r, a);
  const rayita = (c, g, x0, y0, x1, y1, ancho, col) => LUZ.rayita(c, g.estilo, x0, y0, x1, y1, ancho, col);
  function palmera(c, g, u, cx, cy) {
    if (u <= 0) return;
    const e = sube(Math.min(1, u * 1.6)), a = apaga(u, 0.45), n = 10;
    c.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const ang = g.giro + i * TAU / n, r1 = (6 + 34 * e) * g.k, r0 = r1 * 0.45, cae = 14 * u * u * g.k;
      const x1 = cx + Math.cos(ang) * r1, y1 = cy + Math.sin(ang) * r1 + cae;
      rayita(c, g, cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 + cae * 0.5, x1, y1, 2.4 * g.k * (1 - u * 0.7), confeti(i));
      pon(c, i % 2 ? sprite(g.estilo, 'destello', g.col) : cosa(g, i >> 1), x1, y1, (i % 2 ? 3 : 4.5) * g.k, ang, a);
    }
  }

  const GOLPES = {
    resplandor(c, g) {
      const u = g.t / g.dur;
      pon(c, mancha(g.estilo, g.col), 0, 0, 30 * g.k * (0.6 + 0.4 * sube(u)), 0, Math.pow(1 - u, 2) * 0.9);
    },
    manchon(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 2.5)), a = (u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6) * 0.6;
      for (const m of g.manchas) pon(c, mancha('acuarela', m.col), m.dx * e * g.k, m.dy * e * g.k, m.r * g.k * (0.5 + 0.5 * e), m.rot, a);
    },
    aro(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 1.3));
      c.globalAlpha = Math.pow(1 - u, 2) * (g.estilo === 'acuarela' ? 0.8 : 0.9);
      aroDeLuz(c, g.estilo, (22 + 34 * e) * g.k, g.col, (6 * (1 - e) + 2) * g.k * 0.8);
    },
    // el estallido: una flor de burbujitas pastel con sus cositas dentro y un destello en medio
    flor(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 1.7)), a = apaga(u, 0.5), n = 7, col = mezcla(g.col, '#ffffff', 0.25);
      for (let i = 0; i < n; i++) {
        const ang = g.giro + i * TAU / n + u * 0.5, d = (8 + 26 * e) * g.k, ang2 = ang + Math.PI / n, d2 = d * 0.58;
        pon(c, sprite(g.estilo, 'burbujita', col), Math.cos(ang) * d, Math.sin(ang) * d, (3 + 5 * e) * g.k * (1 - 0.3 * u), 0, a);
        pon(c, cosa(g, i), Math.cos(ang2) * d2, Math.sin(ang2) * d2, (2.5 + 3.5 * e) * g.k, ang2 * 0.3, a);
      }
      pon(c, sprite(g.estilo, 'destello', g.col), 0, 0, 9 * g.k * Math.sin(Math.min(1, u * 2) * Math.PI), g.giro, a);
    },
    // el zarpazo: un destello de escarcha que se abre como una flor, con sus cositas en las puntas y la primera en medio
    escarcha(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 2.2)), a = apaga(u, 0.5), L = (8 + 24 * e) * g.k;
      c.rotate(g.giro * 0.2 + u * 0.5); c.globalAlpha = a;
      for (let i = 0; i < 6; i++) {
        c.save(); c.rotate(i * TAU / 6); LUZ.petalo(c, g.estilo, L); c.restore();
        const ang = -Math.PI / 2 + i * TAU / 6;
        pon(c, cosa(g, i), Math.cos(ang) * (L + 6), Math.sin(ang) * (L + 6), 4.5 * g.k * e, ang, a);
      }
      pon(c, cosa(g, 0), 0, 0, 8 * g.k * (0.6 + 0.4 * e), 0, a);
    },
    // la chispa: un brillo con sus cositas que giran alrededor
    chispa(c, g) {
      const u = g.t / g.dur, a = 1 - u * u;
      pon(c, mancha(g.estilo, '#ffe08a'), 0, 0, 24 * g.k * (0.6 + 0.4 * sube(u)), 0, a * 0.7);
      pon(c, sprite(g.estilo, 'destello', g.col), 0, 0, 24 * g.k * Math.sin(Math.min(1, u * 1.25) * Math.PI), u * 1.2, a);
      for (let i = 0; i < 6; i++) {
        const ang = g.giro + i * TAU / 6 + u * 1.2, d = (10 + 28 * sube(u)) * g.k;
        pon(c, cosa(g, i), Math.cos(ang) * d, Math.sin(ang) * d, 5 * g.k * (1 - u * 0.4), ang * 0.3, a);
      }
    },
    // la ola: dos aros de agua que se abren, burbujitas que suben, sus cositas montadas en la ola y una perlita que brilla
    ola(c, g) {
      const u = g.t / g.dur, a = apaga(u, 0.45);
      for (const [r, ret] of [[1, 0], [0.7, 0.18]]) {
        const v = Math.max(0, u - ret), e = sube(Math.min(1, v * 1.5));
        if (v > 0) { c.save(); c.globalAlpha = a * (1 - e * 0.5); aroDeLuz(c, g.estilo, (14 + 50 * e) * r * g.k, '#a8e0ff', 4 * g.k * (1 - e * 0.6)); c.restore(); }
      }
      const e = sube(Math.min(1, u * 1.5)), R = (14 + 50 * e) * g.k;
      for (let i = 0; i < 5; i++) {
        const ang = g.giro + i * TAU / 5 + Math.sin(u * 6 + i) * 0.15;
        pon(c, cosa(g, i), Math.cos(ang) * R, Math.sin(ang) * R * 0.8 - Math.sin(u * 8 + i) * 3, 6 * g.k, Math.sin(u * 6 + i) * 0.4, a);
        pon(c, sprite(g.estilo, 'burbujita', '#c4e8ff'), Math.cos(ang + 0.6) * R * 0.5, -u * 46 * g.k - i * 4, (2 + i % 3) * g.k, 0, a);
      }
      const brilla = 0.6 + 0.4 * Math.sin(u * 14);
      pon(c, sprite(g.estilo, 'perla', g.col), 0, 0, 10 * g.k * (0.7 + 0.3 * e), 0, a);
      pon(c, sprite(g.estilo, 'destello', '#ffffff'), -3.5 * g.k, -3.5 * g.k, 7 * g.k * brilla, u * 2, a * brilla);
    },
    // los fuegos: dos palmeras de chispas pastel que estallan hacia fuera y caen un poco, con sus cositas en las puntas
    fuegos(c, g) {
      const u = g.t / g.dur;
      palmera(c, g, u, 0, 0);
      palmera(c, g, (u - 0.25) / 0.75, 16 * g.k * Math.cos(g.giro), -14 * g.k);
    },
    // las pompas: pompas de jabón irisadas con una cosita dentro que suben meciéndose y estallan suaves soltando un destello
    pompas(c, g) {
      const u = g.t / g.dur;
      for (let i = 0; i < 7; i++) {
        const fin = 0.55 + 0.06 * i, x = Math.sin(g.giro + i * 2.4) * 26 * g.k + Math.sin(u * 7 + i) * 4, y = (8 - (8 + 60 * u) * (0.6 + i * 0.07)) * g.k;
        if (u < fin) {
          const r = (8 + i % 3 * 3) * g.k * (0.4 + 0.6 * sube(Math.min(1, u * 3)));
          pon(c, cosa(g, i), x, y, r * 0.55, Math.sin(u * 4 + i) * 0.4, 0.9);
          pompa(c, g, x, y, r, 1);
        } else {
          const v = Math.min(1, (u - fin) / 0.25);
          for (let j = 0; j < 4; j++) { const ang = j * TAU / 4 + i; pon(c, sprite(g.estilo, 'destello', g.col), x + Math.cos(ang) * 9 * v * g.k, y + Math.sin(ang) * 9 * v * g.k, 2.5 * g.k * (1 - v), 0, 1 - v); }
        }
      }
    },
    // la tinta: manchas de tinta pastel que se abren y sus cositas girando en remolino hacia fuera
    tinta(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 2)), a = apaga(u, 0.4), tinta = mezcla(g.col, '#d4b4f2', 0.45);
      for (let i = 0; i < 5; i++) {
        const ang = g.giro + i * TAU / 5, d = 16 * e * g.k;
        pon(c, mancha(g.estilo, i % 2 ? tinta : mezcla(tinta, confeti(i), 0.4)), Math.cos(ang) * d, Math.sin(ang) * d, (18 + 8 * (i % 3)) * g.k * (0.4 + 0.6 * e), ang, a * 0.85);
      }
      for (let i = 0; i < 8; i++) {
        const ang = g.giro + i * TAU / 8 + u * 5, d = (4 + 38 * u) * g.k;
        pon(c, cosa(g, i), Math.cos(ang) * d, Math.sin(ang) * d, 6 * g.k * (1 - u * 0.4), ang, a);
      }
    },
    // el chaparrón: sus cositas caen desde arriba sobre la burbuja y salpican un aro pequeño al llegar
    chaparron(c, g) {
      const u = g.t / g.dur;
      for (let i = 0; i < 9; i++) {
        const ini = i * 0.05, v = (u - ini) / 0.45, x = Math.sin(g.giro + i * 2.1) * 30 * g.k, y1 = Math.cos(i * 1.7) * 10 * g.k;
        if (v <= 0) continue;
        if (v < 1) { pon(c, cosa(g, i), x, lerp(-90 * g.k, y1, v * v), 6 * g.k, Math.sin(i + u * 6) * 0.4, Math.min(1, v * 3)); continue; }
        const w = Math.min(1, (v - 1) * 0.9);
        pon(c, cosa(g, i), x, y1 + w * 6 * g.k, 6 * g.k * (1 - w * 0.5), 0, 1 - w);
        c.save(); c.translate(x, y1); c.globalAlpha = (1 - w) * 0.8; aroDeLuz(c, g.estilo, (3 + 10 * w) * g.k, g.col, 2 * g.k); c.restore();
      }
    },
    // el corro: sus cositas dan vueltas alrededor de la burbuja, se abren y se apagan, con destellitos entre ellas
    carrusel(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 1.4)), a = apaga(u, 0.55), giro = g.giro + 9 * sube(u), R = (10 + 28 * e) * g.k;
      for (let i = 0; i < 8; i++) {
        const ang = giro + i * TAU / 8;
        pon(c, cosa(g, i), Math.cos(ang) * R, Math.sin(ang) * R, 6 * g.k * (0.6 + 0.4 * e), ang + Math.PI / 2, a);
        pon(c, sprite(g.estilo, 'destello', g.col), Math.cos(ang + 0.4) * R * 0.75, Math.sin(ang + 0.4) * R * 0.75, 2.5 * g.k, 0, a * (0.5 + 0.5 * Math.sin(u * 20 + i)));
      }
    },
  };
  // los extras de PP_ATAQUE.EXTRA con dibujo propio ('anillo' es solo otra onda)
  const DIBUJO_EXTRA = Object.freeze(['flor', 'escarcha', 'chispa', 'ola', 'fuegos', 'pompas', 'tinta', 'chaparron', 'carrusel']);
  // lo que dura cada dibujo propio (los que llevan más cositas, algo más)
  const DURA = Object.freeze({ pompas: 1.5, chaparron: 1.6, carrusel: 1.4, tinta: 1.3, fuegos: 1.3, ola: 1.3 });
  function pinta(c, g) {
    if (g.t < 0) return;
    c.save(); c.translate(g.x, g.y); c.scale(E, E);
    GOLPES[g.tipo](c, g);
    c.restore();
  }
  // los golpes de un ataque al llegar a (x, y): el fondo del estilo (resplandor o manchón de aguada), un aro de luz por onda y
  // el dibujo propio de su golpe con sus cositas; `g` es PP_ATAQUE.golpe y `rnd` el azar
  function golpes(x, y, g, ataque, rnd) {
    const col = ES.pastel(ataque.color), base = { x, y, t: 0, k: g.k, col, estilo: ataque.estilo, giro: rnd() * TAU, piezas: ataque.piezas };
    const de = o => Object.assign({}, base, o), out = [];
    if (ataque.estilo === 'acuarela') {
      const manchas = PP_ATAQUE.CONFETI.slice(0, 4).map(cc => ({ col: mezcla(col, cc, 0.5), dx: lerp(-14, 14, rnd()), dy: lerp(-14, 14, rnd()), r: lerp(14, 22, rnd()), rot: rnd() * TAU }));
      out.push(de({ tipo: 'manchon', dur: 1.9, fondo: true, manchas }));
    } else out.push(de({ tipo: 'resplandor', dur: 0.8 }));
    for (const o of g.ondas) out.push(de({ tipo: 'aro', dur: 1, t: -o.retraso, k: o.k }));
    if (DIBUJO_EXTRA.includes(g.extra)) out.push(de({ tipo: g.extra, dur: DURA[g.extra] || 1.1 }));
    return out;
  }
  return Object.freeze({ GOLPES, DIBUJO_EXTRA, golpes, pinta });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, lo que se ve y se oye (tarea #160, ADR 197).
// El compañero que salta vuela por su ruta PROPIA (revisión del 21-11-2026: un ataque por compañero), se
// estira al despegar (con su cara de siempre), deja una estela de su color llena de sus cositas, golpea con doble aro de luz,
// su golpe propio y una ráfaga de cositas y confeti, y el tablero se mece un poco (intensidad Fiesta), todo cozy y sin
// contorno, en el estilo fijo del compañero (hada o acuarela). Las cuentas están en js/comun/ataques/ataques.js (PP_ATAQUE), el dibujo de
// cada estilo en js/comun/ataques/ataques-estilos.js (PP_ATAQUE_ESTILO, con las piezas de js/comun/ataques/ataques-piezas.js o los dibujos
// img-liso/fx-<pieza>.png de Yoshi si ya llegaron) y los golpes en js/comun/ataques/ataques-golpes.js. Lo engancha js/comun/dibujo/efectos.js (vuelo y avance), js/comun/dibujo/pintar.js
// (dibujo) y js/comun/partida/partida.js (golpe y sonido).
// Los que NO saltan (revisión del 25-11-2026, Pepins) lucen su ataque con luce(id, tipo): vuelan de su hueco a lo que tocan
// (la burbuja que marcan, el contador de la cabecera o el tablero: js/comun/ataques/ataques-destino.js) y vuelven, con un golpe suave de su
// estilo al llegar; el contador brilla un instante y la burbuja de la pista queda marcada con su aro de luz, su lupa (su primera
// cosita) y destellos que giran mientras siga la pista. Solo se ve: lo llaman junto a ppFxHabilidad sin tocar lo que hace la habilidad.
// Con muchos ataques a la vez manda el presupuesto de efectos (tarea 454 del tablero, js/comun/ataques/ataques-presupuesto.js): pasado su tope,
// cada estela, ráfaga y golpe nuevo sale con menos piezas (con el ahorro de batería, el tope es la mitad).
'use strict';
const PP_ATAQUE_FX = (() => {
  const estado = { parts: [], puntos: [], golpes: [], brillos: [], marca: null };
  // el ataque de un compañero: su habilidad (la ficha del álbum) y su color, por si no tiene fila de cositas
  function ataqueDe(id) {
    const info = PP_COMP.INFO[id], sl = ppSlimeDe(id) || {};
    return PP_ATAQUE.de(id, info ? info.hab : null, sl.color2 || sl.color || '#ffffff');
  }
  function limpia() { estado.parts = []; estado.puntos = []; estado.golpes = []; estado.brillos = []; estado.marca = null; }
  // un vuelo nuevo (lo crea ppFxVuelo): lleva su ataque
  function prepara(v, n) { v.ataque = ataqueDe(v.id); v.acc = 0; v.n = n; }
  const caja = () => ({ ancho: 540, alto: PP_V.H });
  function punto(v) {
    const a = { x: v.x0, y: v.y0 }, b = { x: v.x1, y: v.y1 }, u = v.t / v.dur;
    return v.luce ? PP_ATAQUE_DESTINO.ruta(v.ataque.vuelo, a, b, u, caja(), undefined, contexto(v)) : PP_ATAQUE.ruta(v.ataque.vuelo, a, b, u, contexto(v));
  }
  // el centro y el lado del tablero de un vuelo (los tipos de ataque nuevos, js/comun/ataques/ataques-modos.js, se mueven respecto al tablero)
  function contexto(v) {
    if (!v.ctx) { const g = ppGeom(v.n || (v.luce && v.luce.T && v.luce.T.n) || 5); v.ctx = { cx: g.x + g.lado / 2, cy: g.y + g.lado / 2, lado: g.lado }; }   // una vez por vuelo
    return v.ctx;
  }
  // los momentos de un vuelo (una corona de cositas en el centro, una cascada desde arriba): cada uno sale una vez, a su hora
  function momentos(v) {
    const lista = PP_ATAQUE_MODOS.momentos(v.ataque.vuelo);
    if (!lista.length) return;
    v.hechos = v.hechos || {};
    const u = v.luce ? idaDe(v) : v.t / v.dur;   // los que lucen: lo que llevan de ida
    lista.forEach((m, k) => { if (!v.hechos[k] && u >= m.u) { v.hechos[k] = true; dispara(v, m); } });
  }
  const idaDe = v => { const r = PP_ATAQUE_DESTINO.tramo(v.t / v.dur); return r.ida ? r.k : 1; };
  function dispara(v, m) {
    const p = punto(v), a = v.ataque, g = PP_ATAQUE.golpe(a.golpe, false);
    if (m.tipo === 'cascada') return sueltaCositas(PP_ATAQUE_MODOS.cascada(v.x1, p.y, a, Math.random, Math.round(14 * m.escala)));
    sueltaCositas(PP_ATAQUE.rafaga(p.x, p.y, Object.freeze({ ...g, rafaga: Math.max(1, Math.round((g.rafaga || 0) * m.escala)) }), a, Math.random));
  }
  // la estela sale en el vuelo de los que saltan y en la ida de los que lucen (a la vuelta, limpio)
  const dejaEstela = v => v.ataque && v.t < v.dur && (!v.luce || v.t < v.dur * PP_ATAQUE_DESTINO.IDA);
  // la estela de un vuelo en este paso: un punto de luz (o de aguada) y las cositas que tocan, cada una con su mota de polvo
  function estela(v, dt) {
    const p = punto(v), e = PP_ATAQUE.emite(v.acc, dt, (v.luce ? PP_ATAQUE.INTENSIDAD.normal : PP_ATAQUE.FIESTA).porSegundo * (v.luce ? 1 : PP_ATAQUE_MODOS.densidad(v.ataque.vuelo))), a = v.ataque;   // los que lucen, más suave
    v.acc = e.acc;
    if (PRES.cuantas(1, estado.puntos.length, PRES.TOPE.puntos, cabe())) estado.puntos.push({ x: p.x, y: p.y, v: 1, rot: Math.random() * Math.PI * 2, col: PP_ATAQUE_ESTILO.pastel(a.color), estilo: a.estilo });
    const cositas = [], polvo = [];   // por separado: si el presupuesto recorta, quedan de las dos
    for (let k = 0; k < e.n; k++) { cositas.push(PP_ATAQUE.cosita(p.x, p.y, a, Math.random)); polvo.push(PP_ATAQUE.polvo(p.x, p.y, a, Math.random)); }
    sueltaCositas(cositas.concat(polvo));
  }
  /* ---------- el presupuesto de efectos (js/comun/ataques/ataques-presupuesto.js): con muchos ataques a la vez, cada uno nuevo pinta menos ---------- */
  const PRES = PP_ATAQUE_PRESUPUESTO;
  const cabe = () => 1 / PP_AHORRO.pasoParticulas();   // con el ahorro de batería, la mitad
  function sueltaCositas(lista) { estado.parts.push(...PRES.recorta(lista, estado.parts.length, PRES.TOPE.cositas, cabe())); }
  function sueltaGolpes(lista) { estado.golpes.push(...PRES.golpes(lista, estado.golpes.length, PRES.TOPE.golpes, cabe())); }
  function avanza(dt, vuelos) {
    for (const v of vuelos) if (dejaEstela(v)) estela(v, dt);
    for (const v of vuelos) if (v.ataque) momentos(v);
    for (const v of vuelos) if (v.luce && !v.luce.llego && v.t >= v.dur * PP_ATAQUE_DESTINO.IDA) llega(v);
    estado.parts = PP_ATAQUE.avanzaCositas(estado.parts, dt);
    for (const b of estado.brillos) b.t += dt;
    estado.brillos = estado.brillos.filter(b => b.t < b.dur);
    avanzaMarca(dt);
    for (const q of estado.puntos) q.v -= dt * PP_ATAQUE_ESTILO.DESVANECE[q.estilo];
    estado.puntos = estado.puntos.filter(q => q.v > 0);
    for (const g of estado.golpes) g.t += dt;
    estado.golpes = estado.golpes.filter(g => g.t < g.dur);
  }
  // el golpe del compañero `id` al llegar a la burbuja i
  // `grande: true` en su fila de PP_ATAQUES.cositas: golpea con la fuerza del CEO (los místicos, tarea 839)
  const ataqueFila = id => PP_ATAQUES.cositas[id] || {};
  function golpe(T, i, id) {
    const a = ataqueDe(id), grande = id === 'ceo' || !!ataqueFila(id).grande, g = PP_ATAQUE.golpe(a.golpe, grande), [x, y] = ppCentro(ppGeom(T.n), i);
    sueltaGolpes(PP_ATAQUE_GOLPES.golpes(x, y, g, a, Math.random));
    sueltaCositas(PP_ATAQUE.rafaga(x, y, g, a, Math.random));
    PP_FX.temblor = Math.max(PP_FX.temblor, g.temblor);
    ppVibra(grande ? [40, 30, 60] : 30);
  }
  // el sonido al despegar: el de la forma si sonidos.js lo tiene; si no, el salto de siempre
  function suena(id) {
    const s = ataqueDe(id).sonido;
    play(s && typeof SFX[s] === 'function' ? s : 'ppSalto');
  }

  /* ---------- los que no saltan lucen su ataque hacia lo que tocan (js/comun/ataques/ataques-destino.js) ---------- */
  const DUR_LUCE = 1.5;   // segundos de ida y vuelta
  const pantalla = () => (PP_PANT.actual === 'duelo' ? 'duelo' : 'sala');
  const tableroAhora = () => (pantalla() === 'duelo' ? PP_MODOS.pide('duelo', 'tablero') : PP_P && PP_P.T) || null;   // el del duelo lo da su modo (js/comun/pantallas/modos.js)
  // las burbujas que marca ahora la pista: la de los niveles (T.pista) o las de la jugada que gana en un nivel con duelo
  // (solo las que siguen arriba: en un duelo, la jugada que gana sigue en pistaNim hasta acabar el turno)
  function marcadas(T) {
    const m = T.pista !== null && T.pista !== undefined ? [T.pista] : (T.nim && T.nim.pistaNim) || [];
    return m.filter(i => !T.up || T.up[i]);
  }
  const deCelda = (T, i) => { const [x, y] = ppCentro(ppGeom(T.n), i); return { x, y }; };
  const centroTablero = T => { const g = ppGeom(T.n); return { x: g.x + g.lado / 2, y: g.y + g.lado / 2 }; };
  // de dónde sale: de su hueco del equipo si está a la vista; el CEO del duelo, de su cara; si no, desde abajo de la pantalla
  function origen(id, T) {
    if (id === 'ceo' && pantalla() === 'duelo') return { x: 400, y: 100 };
    const k = !T.nim && pantalla() === 'sala' ? ppEquipoNivel(T.d).indexOf(id) : -1;
    if (k < 0) return { x: 270, y: PP_V.H + 20 };
    const [x, y] = ppHuecoEquipo(k, T.n);
    return { x, y };
  }
  // adónde va y qué deja al llegar: el brillo del contador o la marca en las burbujas de la pista
  function destino(tipo, T, celda) {
    const zona = pantalla() === 'sala' && T.nim ? 'nim' : pantalla(), c = PP_ATAQUE_DESTINO.cabecera(tipo, zona), m = tipo === 'pista' ? marcadas(T) : [];
    if (c) return { b: c, brillo: true, marca: null };
    if (m.length) return { b: deCelda(T, m[0]), brillo: false, marca: m.slice() };
    return { b: celda === undefined ? centroTablero(T) : deCelda(T, celda), brillo: false, marca: null };
  }
  // el compañero `id` luce su ataque hacia lo que toca su habilidad (o `tipo`, si quien llama lo sabe mejor: el corazón del
  // Premio doble) o, en el tablero, hacia la burbuja `celda`. 
  function luce(id, tipo, celda) {
    const T = tableroAhora();
    if (!T) return;
    const info = PP_COMP.INFO[id], a = origen(id, T), d = destino(tipo || PP_ATAQUE_DESTINO.tipo(info ? info.hab : null), T, celda);
    PP_FX.vuelos.push({ id, x0: a.x, y0: a.y, x1: d.b.x, y1: d.b.y, t: 0, dur: DUR_LUCE, ataque: ataqueDe(id), acc: 0, luce: { brillo: d.brillo, marca: d.marca, T, llego: false } });
  }
  // al llegar: un golpe suave de su estilo (intensidad normal, sin temblor) y el brillo del contador o la marca de la pista
  function llega(v) {
    const a = v.ataque, g = PP_ATAQUE.golpe(a.golpe, false, PP_ATAQUE.INTENSIDAD.normal), L = v.luce;
    L.llego = true;
    sueltaGolpes(PP_ATAQUE_GOLPES.golpes(v.x1, v.y1, g, a, Math.random));
    sueltaCositas(PP_ATAQUE.rafaga(v.x1, v.y1, g, a, Math.random, PP_ATAQUE.INTENSIDAD.normal.tam));
    if (L.brillo) estado.brillos.push({ x: v.x1, y: v.y1, t: 0, dur: 0.9, col: PP_ATAQUE_ESTILO.pastel(a.color), estilo: a.estilo });
    if (L.marca) estado.marca = { celdas: L.marca, T: L.T, ataque: a, t: 0 };
  }
  // la marca dura lo que dure la pista en alguna de sus burbujas (y en el mismo tablero)
  const sigueMarca = m => m.T === tableroAhora() && m.celdas.some(i => marcadas(m.T).includes(i));
  function avanzaMarca(dt) {
    if (!estado.marca) return;
    estado.marca.t += dt;
    if (!sigueMarca(estado.marca)) estado.marca = null;
  }

  /* ---------- dibujo (en el estilo de cada compañero: js/comun/ataques/ataques-estilos.js) ---------- */
  // detrás el manchón de aguada; luego la estela, las cositas y delante los aros y el dibujo propio de cada golpe
  function pinta(c) {
    const E = PP_ATAQUE_ESTILO, G = PP_ATAQUE_GOLPES;
    for (const g of estado.golpes) if (g.fondo) G.pinta(c, g);
    for (const q of estado.puntos) E.pintaPunto(c, q);
    for (const p of estado.parts) E.pintaCosita(c, p);
    for (const g of estado.golpes) if (!g.fondo) G.pinta(c, g);
    for (const b of estado.brillos) pintaBrillo(c, b);
    if (estado.marca && sigueMarca(estado.marca)) pintaMarca(c, estado.marca);
  }
  // el contador que recibe el ataque brilla un instante: un punto de luz (o de aguada) y un aro que se abre
  function pintaBrillo(c, b) {
    const E = PP_ATAQUE_ESTILO, u = b.t / b.dur, e = 1 - Math.pow(1 - u, 3), al = Math.pow(1 - u, 1.5);
    E.pon(c, E.mancha(b.estilo, b.col), b.x, b.y, 30 * (0.7 + 0.3 * e), 0, al * 0.6);
    c.save(); c.translate(b.x, b.y); c.globalAlpha = al;
    PP_ATAQUE_LUCES.aro(c, b.estilo, 22 + 30 * e, b.col, 6 * (1 - e) + 2);
    c.restore();
  }
  // la burbuja marcada (como en el boceto cozy de Lola): un resplandor, su aro de luz que late, destellos que giran y la lupa
  // (la primera cosita del compañero) flotando arriba a la derecha
  function pintaMarca(c, m) {
    const E = PP_ATAQUE_ESTILO, a = m.ataque, r = ppGeom(m.T.n).celda * 0.4, ent = Math.min(1, m.t / 0.35), pulso = 1 + 0.05 * Math.sin(m.t * 4);
    const hada = a.estilo !== 'acuarela', n = hada ? 5 : 3, ahora = marcadas(m.T);
    for (const i of m.celdas) {
      if (!ahora.includes(i)) continue;
      const p = deCelda(m.T, i);
      E.pon(c, E.mancha(a.estilo, '#ffe08a'), p.x, p.y, r * 0.75 * ent, 0, hada ? 0.55 : 0.45);
      c.save(); c.translate(p.x, p.y);
      PP_ATAQUE_LUCES.aro(c, a.estilo, (r + 8) * pulso * ent, E.pastel(a.color), 10);   // su aro de luz, de su color
      PP_ATAQUE_LUCES.aro(c, a.estilo, (r + 8) * pulso * ent, '#ffd45c', 4);
      c.restore();
      for (let k = 0; k < n; k++) {
        const ang = m.t * 1.2 + k * Math.PI * 2 / n, rr = (r + 18) * ent, tw = 0.75 + 0.25 * Math.sin(m.t * 5 + k * 1.7);
        E.pon(c, E.sprite(a.estilo, 'destello', E.pastel(a.color)), p.x + Math.cos(ang) * rr, p.y + Math.sin(ang) * rr, r * 0.45 * tw, 0, ent * tw);
      }
      E.pon(c, E.sprite(a.estilo, a.piezas[0], E.pastel(a.color)), p.x + r * 0.6, p.y - r * 0.75 + Math.sin(m.t * 2.5) * 3, r * 0.6 * ent, -0.3, ent);
    }
  }
  // lo que lleva de despegue (para el estirón: los que lucen despegan una vez, a la ida) y cuánto ha crecido en el aire (0 a 1)
  const despegue = (v, u) => { if (!v.luce) return u; const r = PP_ATAQUE_DESTINO.tramo(u); return r.ida ? r.k : 1; };
  function crece(v, u) {
    if (!v.luce) return Math.sin(u * Math.PI);
    const r = PP_ATAQUE_DESTINO.tramo(u);
    return r.ida ? Math.sin(r.k * Math.PI / 2) : Math.cos(r.k * Math.PI / 2);
  }
  // el compañero en el aire: por su ruta, girando lo que diga y estirado al despegar, con su cara de siempre
  function pintaVuelo(c, v, t) {
    const u = Math.min(1, v.t / v.dur), p = punto(v), [sx, sy] = PP_ATAQUE.estira(despegue(v, u));
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(sx, sy);
    ppSlimeRepuestoOImagen(c, v.id, 0, 0, 34 + crece(v, u) * 10, t, 1);
    c.restore();
  }
  return Object.freeze({ ataqueDe, limpia, prepara, avanza, golpe, suena, luce, pinta, pintaVuelo, estado });
})();

;
// Fans of Pop · EFECTOS: lo que hace que el pop se SIENTA. Cada burbuja tiene su propia animación de aplastar y estirar
// (squash & stretch) al cambiar de estado, salen gotitas de gelatina, la pantalla tiembla un pelín, el slime salta fuera
// de su burbuja al liberarlo y el corazón perdido parpadea. Solo estado y avance; el dibujo está en pintar.js.
// Con el estilo de mundos (js/comun/mundos/estilo-mundo.js) cada pop suelta además chispas pastel, la bandeja da un
// botecito y al acabar el nivel llueve confeti: las cuentas están en js/comun/dibujo/chispas.js (PP_CHISPAS).
'use strict';
const PP_FX = { celdas: {}, pulsada: -1, parts: [], temblor: 0, dano: 0, saltos: [], textos: [], entrada: 0, pista: 0, vuelos: [], brilla: {}, combo: null, comboCola: [], ondas: [], bote: Infinity };
// si el tablero `T` es de un mundo píxel (región 3): su fondo se pinta en píxeles (js/comun/dibujo/yoshi-nuevo.js)
function ppFxEsPixel(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return !!M && PP_YOSHI.esPixel(M.fondo);
}
function ppFxEntraSala(T) {
  PP_FX.celdas = {}; PP_FX.parts = []; PP_FX.saltos = []; PP_FX.textos = []; PP_FX.vuelos = []; PP_FX.ondas = []; PP_FX.combo = null; PP_FX.comboCola = []; PP_FX.pulsada = -1; PP_FX.entrada = 1; PP_FX.temblor = 0; PP_FX.bote = Infinity;
  PP_FX.pixel = ppFxEsPixel(T);   // en un mundo píxel, las chispas, el confeti y las ondas van en cuadraditos (tarea 618)
  PP_ATAQUE_FX.limpia();   // la estela y los golpes de los ataques de los compañeros (js/comun/ataques/ataques-fx.js)
  for (let i = 0; i < T.up.length; i++) PP_FX.celdas[i] = { t: 9, dir: T.up[i] ? 'sube' : 'pop', demora: (i % T.n + Math.floor(i / T.n)) * 0.045 };
  if (T.pista !== null) { PP_FX.pista = 0.6; play('ppPista'); }
}
function ppFxToque(T, i, r) {
  const n = T.n;
  PP_TUNEL_DIBUJO.toque(T, i, r);   // región 3: el «+1» de la moneda y la flechita del pop que no se ve
  PP_ESPACIO_DIBUJO.toque(T, i, r);   // región 4: el aro del planeta y el destello de los agujeros (js/comun/dibujo/espacio-dibujo.js)
  for (const j of r.pops) { PP_FX.celdas[j] = { t: 0, dir: 'pop', demora: j === i ? 0 : 0.05 }; }
  for (const j of r.subes) { PP_FX.celdas[j] = { t: 0, dir: 'sube', demora: j === i ? 0 : 0.05 }; }
  // las dobles que pierden la nata: rebotan (como al subir) y sueltan nata y virutas
  const gg = ppGeom(n);
  for (const j of r.grietas || []) {
    PP_FX.celdas[j] = { t: 0, dir: 'sube', demora: j === i ? 0 : 0.05 };
    const [cx, cy] = ppCentro(gg, j);
    for (let k = 0; k < 9; k++) { const a = rand(0, Math.PI * 2), v = rand(80, 220); PP_FX.parts.push({ x: cx, y: cy - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: rand(3, 6), t: 0, vida: rand(0.4, 0.7), col: ['#ffffff', '#fff3d6', '#ff6ec7', '#5be7ff', '#ffd64a'][k % 5] }); }
    setTimeout(() => play('ppUnpop', j), 30);
  }
  // sonidos: el pop de la tocada primero, las vecinas un pelín después
  r.pops.forEach((j, k) => setTimeout(() => play('ppPopTablero', j), j === i ? 0 : 45 + k * 20));
  r.subes.forEach((j, k) => setTimeout(() => play('ppUnpop', j), 60 + k * 20));
  ppVibra(r.pops.length > 2 ? 18 : 10);
  PP_FX.temblor = Math.max(PP_FX.temblor, 0.25 + 0.08 * r.pops.length);
  ppFxVida(n, r.pops);
  // gotitas de gelatina desde cada burbuja reventada
  const g = ppGeom(n);
  for (const j of r.pops) {
    const [cx, cy] = ppCentro(g, j), col = T.slimes[j] ? ppSlimeDe(T.slimes[j]).color : null;   // ppSlimeDe: también los Animales atrapados (tarea #142)
    for (let k = 0; k < 7; k++) { const a = rand(0, Math.PI * 2), v = rand(90, 260); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rand(3, 7), t: 0, vida: rand(0.35, 0.6), col: col || ppColorBurbuja(j, n, 0) }); }
  }
  if (r.hecho) {
    // los slimes salen de sus burbujas de un salto
    for (const j in T.slimes) { const [cx, cy] = ppCentro(g, +j); PP_FX.saltos.push({ id: T.slimes[j], x: cx, y: cy, t: 0 }); }
    for (let k = 0; k < 30; k++) { const a = rand(0, Math.PI * 2), v = rand(120, 380); PP_FX.parts.push({ x: 270, y: g.y + g.lado / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, r: rand(4, 9), t: 0, vida: rand(0.6, 1.1), col: ['#ff6ec7', '#5be7ff', '#ffd64a', '#9dff6e'][k % 4] }); }
    ppVibra([20, 30, 20, 30, 40]);
  }
}
// «vida al hacer pop» (tarea #110): chispas pastel en círculo desde cada burbuja que hace pop y el botecito de la bandeja
function ppFxVida(n, pops) {
  PP_FX.bote = 0;
  const g = ppGeom(n);
  const colores = PP_POPS_REVENTAR.colores() || undefined;   // las del pop puesto (js/comun/pops/pops-reventar.js)
  for (const j of pops) { const [cx, cy] = ppCentro(g, j); PP_FX.parts.push(...PP_CHISPAS.chispas(cx, cy, Math.random, colores)); }
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts);
}
// cuánto baja el tablero ahora mismo por el botecito (píxeles de diseño; 0 si no toca): lo usa el dibujo de la sala
function ppFxBote() { return PP_CHISPAS.bote(PP_FX.bote); }
// lluvia de confeti al superar todas las burbujas del nivel (T es el tablero; hoy cae a lo ancho de la pantalla)
function ppFxConfeti(T) {
  if (!T) return;
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts.concat(PP_CHISPAS.confeti(540, Math.random)));
}
function ppFxDano() { PP_FX.dano = 1; PP_FX.temblor = Math.max(PP_FX.temblor, 0.6); ppFlota(tr('-1 corazón'), 270, 205, '#ff5a5a', false); }
function ppFxCura(n) { ppFlota('+' + n, 270, 205, '#7bff7b', false); for (let k = 0; k < 12; k++) PP_FX.parts.push({ x: rand(60, 200), y: 92, vx: rand(-30, 30), vy: rand(-120, -40), r: rand(3, 5), t: 0, vida: 0.8, col: '#7bff7b' }); }
// un texto que flota y se va; en los duelos, más grande y más rato (tarea #129, js/comun/dibujo/letras-duelo.js). `grande` false: el de siempre
// (el -1 y el +1 de los corazones, que salen junto a la cabecera y no deben taparla)
// en un duelo sale en bocadillo y uno nuevo quita el anterior (si no, se pisarían: duran de 3 a 7 s; tarea 805)
function ppFlota(s, x, y, col, grande = ppEnDuelo()) {
  if (grande) PP_FX.textos = PP_FX.textos.filter(t => !t.grande);
  PP_FX.textos.push({ s, x, y, col, t: 0, ...ppFlotaEstilo(s, grande) });
}
const ppEnDuelo = () => PP_PANT.actual === 'duelo' || !!(PP_PANT.actual === 'sala' && PP_P && PP_P.T && PP_P.T.nim);
// un slime del equipo actúa: su hueco brilla y da un saltito
function ppFxHabilidad(id) { PP_FX.brilla[id] = 1; fire('pp-companero', id); }   // un compañero actúa: brilla su hueco y lo cuenta el medidor de fps (js/comun/partida/rendimiento-partida.js)
// el letrero de COMBO: crece con cada toque bueno seguido
// `i`: la burbuja del toque que lo hace (el letrero sale junto a ella: js/comun/combos/combo-letrero.js); -1, el sitio de siempre
// Si el de ahora apenas se ha visto (los compañeros suben el combo muy seguido), el nuevo espera en fila (PP_FX.comboCola):
// así se ve cada paso, x3, x4, x5… (Pepins, 26-11-2026, tarea 399; cuánto se ve cada uno: PP_COMBO_LETRERO.cede)
// Si el combo se rompió y empieza otra cadena, la fila se vacía y el nuevo sale ya.
function ppFxCombo(n, i = -1) {
  const L = PP_COMBO_LETRERO, cola = PP_FX.comboCola, ultimo = cola.length ? cola[cola.length - 1].n : PP_FX.combo && PP_FX.combo.n;
  const enFila = PP_FX.combo && L.sigue(n, ultimo) && (cola.length > 0 || !L.cede(PP_FX.combo.t, 1));
  if (enFila) { cola.push({ n, i }); return; }
  PP_FX.comboCola = [];
  ppFxMuestraCombo({ n, i });
}
// ¿se sigue jugando el nivel? Si se acaba o sales, lo que esperaba en la fila ya no sale (ni suena)
const ppFxEnNivel = () => typeof PP_P !== 'undefined' && !!PP_P && !!PP_P.T && !PP_P.T.hecho;
function ppFxMuestraCombo({ n, i }) { PP_FX.combo = { n, t: 0, i }; ppVibra(8 + n * 4); play('ppCombo', n); }
// un slime vuela desde su hueco del equipo hasta la burbuja i (llega en `dur` segundos)
// (con el flag 'ataques-companeros' abierto, el vuelo lleva el ataque de su habilidad: js/comun/ataques/ataques-fx.js)
function ppFxVuelo(id, k, i, n, dur) {
  const [x0, y0] = ppHuecoEquipo(k, n), [x1, y1] = ppCentro(ppGeom(n), i), v = { id, x0, y0, x1, y1, t: 0, dur };
  PP_ATAQUE_FX.prepara(v, n); PP_FX.vuelos.push(v);
}
// el golpe del slime al llegar: onda, gotitas de colores y temblor (más grande con el CEO)
function ppFxImpacto(T, i, grande) {
  const [cx, cy] = ppCentro(ppGeom(T.n), i);
  PP_FX.ondas.push({ x: cx, y: cy, t: 0, r: grande ? 220 : 120 });
  for (let k = 0; k < (grande ? 40 : 18); k++) { const a = rand(0, Math.PI * 2), v = rand(140, grande ? 520 : 360); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, r: rand(4, grande ? 11 : 8), t: 0, vida: rand(0.5, 0.9), col: ['#ff6ec7', '#5be7ff', '#ffd64a', '#9dff6e', '#fff'][k % 5] }); }
  PP_FX.temblor = Math.max(PP_FX.temblor, grande ? 1.2 : 0.7);
  ppVibra(grande ? [40, 30, 60] : 30);
}
// las partículas caen con la gravedad de siempre (700) salvo las que traen la suya (p.g: chispas y confeti)
function ppFxAvanzaParts(dt) {
  PP_FX.bote += dt;
  for (const p of PP_FX.parts) { p.t += dt; p.vy += (p.g === undefined ? 700 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  PP_FX.parts = PP_FX.parts.filter(p => p.t < p.vida);
}
function ppFxAvanza(dt) {
  for (const k in PP_FX.celdas) PP_FX.celdas[k].t += dt;
  PP_FX.temblor = Math.max(0, PP_FX.temblor - dt * 2.2);
  PP_FX.dano = Math.max(0, PP_FX.dano - dt * 1.6);
  PP_FX.entrada = Math.max(0, PP_FX.entrada - dt * 1.4);
  PP_FX.pista = Math.max(0, PP_FX.pista - dt);
  ppFxAvanzaParts(dt);
  for (const s of PP_FX.saltos) s.t += dt;
  for (const v of PP_FX.vuelos) v.t += dt;
  PP_ATAQUE_FX.avanza(dt, PP_FX.vuelos);
  PP_FX.vuelos = PP_FX.vuelos.filter(v => v.t < v.dur);
  for (const o of PP_FX.ondas) o.t += dt;
  PP_FX.ondas = PP_FX.ondas.filter(o => o.t < 0.45);
  for (const k in PP_FX.brilla) PP_FX.brilla[k] = Math.max(0, PP_FX.brilla[k] - dt * 1.8);
  if (PP_FX.combo) {
    PP_FX.combo.t += dt;
    if (PP_COMBO_LETRERO.cede(PP_FX.combo.t, PP_FX.comboCola.length)) {   // se acaba (o deja paso al siguiente de la fila)
      PP_FX.combo = null;
      if (!ppFxEnNivel()) PP_FX.comboCola = [];
      if (PP_FX.comboCola.length) ppFxMuestraCombo(PP_FX.comboCola.shift());
    }
  }
  for (const x of PP_FX.textos) x.t += dt;
  PP_FX.textos = PP_FX.textos.filter(x => x.t < x.dura);
}
// aplastar/estirar: devuelve la escala [sx, sy] y la altura (0 = reventada, 1 = arriba) de una burbuja según su animación
function ppAnim(i, up) {
  const a = PP_FX.celdas[i]; if (!a) return [1, 1, up ? 1 : 0];
  const t = Math.max(0, a.t - a.demora);
  if (a.dir === 'pop') {
    // se hunde de golpe, rebota un poco y queda plana
    if (t > 0.42) return [1, 1, 0];
    const h = t < 0.08 ? 1 - t / 0.08 : -Math.sin((t - 0.08) / 0.34 * Math.PI) * 0.18 * (1 - (t - 0.08) / 0.34);
    const sq = t < 0.1 ? 1 + t * 3 : 1 + 0.3 * (1 - (t - 0.1) / 0.32);
    return [sq, 1, Math.max(-0.2, h)];
  }
  // sube: asoma estirada y rebota como gelatina
  if (t > 0.6) return [1, 1, 1];
  const k = t / 0.6, h = 1 - Math.pow(1 - k, 3) * Math.cos(k * 9) ;
  const sy = 1 + Math.sin(k * Math.PI * 3) * 0.22 * (1 - k), sx = 2 - sy;
  return [sx, sy, Math.min(1.25, Math.max(0, h))];
}

;
// Fans of Pop · las caritas de las burbujas (tarea #110): con el estilo del mundo, la burbuja levantada está despierta y parpadea
// a su ritmo; la hundida se duerme («u u» y una z que sube). Dominio puro arriba (el tiempo entra como parámetro), dibujo abajo.
'use strict';

const PP_CARITA = Object.freeze({ parpadeo: 0.15, periodoMin: 2.5, periodoMax: 5.5, zPorSegundo: 0.6 });

/* ---------- dominio: sin reloj, azar ni DOM ---------- */
// un número entre 0 y 1 fijo para cada burbuja (hash entero de i y una sal)
function ppHashCarita(i, sal) {
  let x = Math.imul(((i | 0) + 1) ^ sal, 0x9e3779b1);
  x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) % 10007 / 10007;
}
// apertura de los ojos de la burbuja i en el segundo t: 1 abiertos, 0 cerrados (un parpadeo corto cada 2,5–5,5 s)
function ppParpadeo(i, t) {
  const periodo = PP_CARITA.periodoMin + ppHashCarita(i, 0x51) * (PP_CARITA.periodoMax - PP_CARITA.periodoMin);
  const desfase = ppHashCarita(i, 0xa7) * periodo;
  const fase = (((t + desfase) % periodo) + periodo) % periodo, mitad = PP_CARITA.parpadeo / 2;
  if (fase >= PP_CARITA.parpadeo) return 1;
  return Math.min(1, Math.abs(fase - mitad) / mitad);
}
// qué cara lleva: despierta la levantada, dormida la hundida; ninguna en la doble/triple, con amigo atrapado o especial (o trampa)
function ppCaraDe(up, conAmigo, especial) {
  if (conAmigo || especial) return null;
  if (up === 1) return 'despierta';
  if (up === 0) return 'dormida';
  return null;
}

/* ---------- dibujo ---------- */
function ppCaritaOjo(c, x, y, r, abre, color = '#3a1a1a') {
  const alto = r * Math.max(0.12, abre);
  c.beginPath(); c.ellipse(x, y, r * 0.8, alto, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill();
  if (abre > 0.5) { c.beginPath(); c.arc(x - r * 0.25, y - alto * 0.4, r * 0.28, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); }
}
function ppCaritaColoretes(c, r) {
  c.fillStyle = 'rgba(255,120,150,0.55)';
  for (const lado of [-1, 1]) { c.beginPath(); c.ellipse(lado * r * 0.62, r * 0.22, r * 0.2, r * 0.12, 0, 0, Math.PI * 2); c.fill(); }
}
function ppCaritaDespierta(c, r, abre) {
  ppCaritaColoretes(c, r);
  ppCaritaOjo(c, -r * 0.36, -r * 0.08, r * 0.2, abre); ppCaritaOjo(c, r * 0.36, -r * 0.08, r * 0.2, abre);
  c.beginPath(); c.arc(0, r * 0.12, r * 0.2, Math.PI * 0.15, Math.PI * 0.85); c.lineWidth = Math.max(2, r * 0.1); c.strokeStyle = '#3a1a1a'; c.stroke();
}
// la z dibujada con trazos (no es texto): sube y se desvanece en bucle
function ppCaritaZ(c, r, k) {
  const s = r * 0.16 * (0.7 + 0.5 * k), x = r * 0.55 + k * r * 0.2, y = -r * 0.35 - k * r * 0.7;
  c.save(); c.globalAlpha = 1 - k; c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y - s); c.lineTo(x - s, y + s); c.lineTo(x + s, y + s);
  c.lineWidth = Math.max(3, r * 0.14); c.strokeStyle = '#3a1a1a'; c.stroke();
  c.lineWidth = Math.max(1.5, r * 0.06); c.strokeStyle = '#fff'; c.stroke();
  c.restore();
}
function ppCaritaDormida(c, r, t, i) {
  ppCaritaColoretes(c, r);
  c.lineWidth = Math.max(2, r * 0.09); c.strokeStyle = '#3a1a1a'; c.lineCap = 'round';
  for (const lado of [-1, 1]) { c.beginPath(); c.arc(lado * r * 0.36, -r * 0.1, r * 0.14, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); }
  c.beginPath(); c.ellipse(0, r * 0.18, r * 0.07, r * 0.05, 0, 0, Math.PI * 2); c.fillStyle = '#3a1a1a'; c.fill();
  ppCaritaZ(c, r, (((t * PP_CARITA.zPorSegundo + ppHashCarita(i, 0x3c)) % 1) + 1) % 1);
}
// la carita en (cx, cy) con radio r; abre = apertura de los ojos (ppParpadeo)
function ppPintaCarita(c, cx, cy, r, cara, abre, t, i = 0) {
  if (!cara) return;
  c.save(); c.translate(cx, cy);
  if (cara === 'despierta') ppCaritaDespierta(c, r, abre);
  else ppCaritaDormida(c, r, t, i);
  c.restore();
}
// dónde va la cara según el estilo del mundo (js/comun/mundos/estilo-mundo.js): [desplazamiento vertical, radio], en radios de la burbuja.
// 'tapa' = sobre la tapa de arriba del macaron (visto de lado); 'centro' = en medio del botón (visto desde arriba)
const PP_CARITA_SITIO = Object.freeze({
  tapa: Object.freeze({ arriba: [-0.32, 0.55], abajo: [-0.34, 0.48] }),
  centro: Object.freeze({ arriba: [0.03, 0.74], abajo: [0.08, 0.64] }),
});
// la cara ya colocada: variada (una distinta por burbuja y nivel, js/comun/dibujo/caritas-variadas.js) o la de siempre
function ppCaritaSegunEstilo(c, y, r, cara, i, T, t, caritas) {
  if (caritas && caritas.variadas) {
    const tinta = cara === 'dormida' && caritas.tintaPulsada ? caritas.tintaPulsada : (caritas.tinta || PP_CARA_TINTA);   // pulsado, oscuro; un pop oscuro (tarea 708), clara siempre
    const g = T.d ? T.d.g : 0;
    if (caritas.tema) ppPintaCaraPartes(c, 0, y, r, PP_POPS_CARAS.elige(caritas.tema, cara, i, g), ppParpadeo(i, t), t, i, tinta, PP_POPS_TRAZOS.tablas);   // las del pop puesto (js/comun/pops/)
    else ppPintaCaraVariada(c, 0, y, r, ppCaraVariada(cara, i, g), ppParpadeo(i, t), t, i, tinta);
  }
  else ppPintaCarita(c, 0, y, r, cara, ppParpadeo(i, t), t, i);
}
// la carita de la burbuja i del tablero T, en el sitio que dice el estilo de su mundo y siguiendo su animación (ppBurbuja). `up`: como se ve
// (la de nata del duelo del jefe se ve doble, ppDmUpVisto); sin él, el de T
function ppCaritaEnBurbuja(c, cx, cy, r, i, T, t, caritas = null, up = T.up[i]) {
  if (caritas && caritas.propia) return;   // el dibujo ya trae su cara (el macaron de Yoshi): sin doble cara
  const cara = ppCaraDe(up, !!T.slimes[i], !!(T.esp && T.esp[i]) || T.trampas.has(i));   // la trampa lleva su «!»: sin cara
  if (!cara) return;
  const [sx, sy, h] = ppAnim(i, T.up[i]), sitio = PP_CARITA_SITIO[caritas ? caritas.sitio : 'tapa'];
  c.save(); c.translate(cx, cy);
  if (h > 0.05) {
    const rr = r * (0.85 + 0.15 * h);
    c.scale(sx, sy); ppCaritaSegunEstilo(c, -4 * h + rr * sitio.arriba[0], rr * sitio.arriba[1], cara, i, T, t, caritas);
  } else {
    c.scale(sx, 1); ppCaritaSegunEstilo(c, r * sitio.abajo[0], r * sitio.abajo[1], cara, i, T, t, caritas);
  }
  c.restore();
}

;
// Fans of Pop · CARITAS VARIADAS (tarea #110, Daniel 19-11-2026): muchas caras distintas en la burbuja, tanto en reposo como
// pulsada. Cada burbuja lleva la suya, fija mientras dura el nivel y distinta de un nivel a otro. Una cara es una fila de la tabla
// PP_CARA_PARTES (ojos, boca y un extra); los ojos, bocas y extras son tablas de trazos. Dominio puro arriba, dibujo abajo.
'use strict';

/* ---------- dominio: sin reloj, azar ni DOM ---------- */
const PP_CARAS = Object.freeze({
  despierta: Object.freeze(['sonrisa', 'feliz', 'guino', 'lengua', 'gatito', 'ilusion', 'asombro', 'timida', 'risa', 'silbido']),
  dormida: Object.freeze(['sueno', 'apretada', 'mareada', 'sorpresa', 'carcajada', 'burbuja', 'puchero', 'besito', 'gustito', 'lagrimita']),
});
const PP_CARA_PARTES = Object.freeze({
  // en reposo
  sonrisa: Object.freeze({ ojos: 'punto', boca: 'sonrisa', extra: null }),
  feliz: Object.freeze({ ojos: 'feliz', boca: 'abierta', extra: null }),
  guino: Object.freeze({ ojos: 'guino', boca: 'sonrisa', extra: null }),
  lengua: Object.freeze({ ojos: 'punto', boca: 'lengua', extra: null }),
  gatito: Object.freeze({ ojos: 'punto', boca: 'gato', extra: null }),
  ilusion: Object.freeze({ ojos: 'grande', boca: 'abierta', extra: 'brillo' }),
  asombro: Object.freeze({ ojos: 'redondo', boca: 'o', extra: null }),
  timida: Object.freeze({ ojos: 'punto', boca: 'linea', extra: 'rubor' }),
  risa: Object.freeze({ ojos: 'feliz', boca: 'sonrisa', extra: null }),
  silbido: Object.freeze({ ojos: 'punto', boca: 'o', extra: 'nota' }),
  // pulsada
  sueno: Object.freeze({ ojos: 'dormido', boca: 'punto', extra: 'z' }),
  apretada: Object.freeze({ ojos: 'apretado', boca: 'linea', extra: null }),
  mareada: Object.freeze({ ojos: 'espiral', boca: 'onda', extra: null }),
  sorpresa: Object.freeze({ ojos: 'redondo', boca: 'o', extra: 'gota' }),
  carcajada: Object.freeze({ ojos: 'apretado', boca: 'abierta', extra: null }),
  burbuja: Object.freeze({ ojos: 'dormido', boca: 'linea', extra: 'pompa' }),
  puchero: Object.freeze({ ojos: 'punto', boca: 'puchero', extra: null }),
  besito: Object.freeze({ ojos: 'dormido', boca: 'beso', extra: null }),
  gustito: Object.freeze({ ojos: 'feliz', boca: 'gato', extra: 'rubor' }),
  lagrimita: Object.freeze({ ojos: 'grande', boca: 'puchero', extra: 'gota' }),
});
// la cara de la burbuja i en el nivel `semilla`: `estado` es 'despierta' (levantada) o 'dormida' (pulsada), como da ppCaraDe
function ppCaraVariada(estado, i, semilla) {
  const lista = PP_CARAS[estado === 'despierta' ? 'despierta' : 'dormida'];
  const sal = (estado === 'despierta' ? 0x2d : 0x6b) + Math.imul((semilla | 0) + 1, 0x45d9f3b);
  return lista[Math.floor(ppHashCarita(i, sal) * lista.length) % lista.length];
}

/* ---------- dibujo: todo alrededor de (0, 0) y en radios r de la cara ---------- */
const PP_CARA_TINTA = '#3a1a1a';
function ppCaraTrazo(c, r, grosor = 0.1, tinta = PP_CARA_TINTA) { c.lineWidth = Math.max(2, r * grosor); c.strokeStyle = tinta; c.lineCap = 'round'; c.lineJoin = 'round'; }
function ppCaraArco(c, x, y, radio, desde, hasta) { c.beginPath(); c.arc(x, y, radio, Math.PI * desde, Math.PI * hasta); c.stroke(); }
function ppCaraLinea(c, puntos) { c.beginPath(); puntos.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
function ppCaraDisco(c, x, y, rx, ry, color) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }

// un ojo en (x, 0): `lado` es -1 (izquierdo) o 1; `abre` es el parpadeo (1 abierto, 0 cerrado); `tinta`, el color del trazo
const PP_CARA_OJOS = Object.freeze({
  punto: (c, x, r, lado, abre, tinta) => ppCaritaOjo(c, x, 0, r * 0.2, abre, tinta),
  feliz: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, x, r * 0.06, r * 0.16, 1.1, 1.9); },
  dormido: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraArco(c, x, -r * 0.04, r * 0.15, 0.1, 0.9); },
  apretado: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraLinea(c, [[x + lado * r * 0.15, -r * 0.13], [x - lado * r * 0.1, 0], [x + lado * r * 0.15, r * 0.13]]); },   // «> <»: la punta mira a la nariz
  guino: (c, x, r, lado, abre, tinta) => (lado < 0 ? PP_CARA_OJOS.punto(c, x, r, lado, abre, tinta) : PP_CARA_OJOS.feliz(c, x, r, lado, abre, tinta)),
  grande: (c, x, r, lado, abre, tinta) => {
    ppCaritaOjo(c, x, 0, r * 0.3, abre, tinta);
    if (abre <= 0.5) return;
    if (tinta === PP_CARA_TINTA) ppCaraDisco(c, x + r * 0.08, r * 0.1, r * 0.06, r * 0.06, '#fff');
    else ppCaraDisco(c, x + r * 0.02, r * 0.03, r * 0.12, r * 0.12, PP_CARA_TINTA);   // ojo claro: pupila oscura, para que se lea
  },
  redondo: (c, x, r, lado, abre, tinta) => { ppCaraDisco(c, x, 0, r * 0.2, r * 0.2, '#fff'); ppCaraTrazo(c, r, 0.07, tinta); c.stroke(); ppCaraDisco(c, x, 0, r * 0.08, r * 0.08, PP_CARA_TINTA); },   // la pupila, oscura siempre: va sobre el blanco del ojo
  espiral: (c, x, r, lado, abre, tinta) => {
    ppCaraTrazo(c, r, 0.07, tinta); c.beginPath();
    for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 3.5, d = r * 0.2 * k / 24; c.lineTo(x + Math.cos(a) * d, Math.sin(a) * d); }
    c.stroke();
  },
});
// la boca, centrada en (0, 0)
const PP_CARA_BOCAS = Object.freeze({
  sonrisa: (c, r, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, 0, -r * 0.06, r * 0.2, 0.15, 0.85); },
  abierta: (c, r, tinta) => {
    c.beginPath(); c.arc(0, -r * 0.02, r * 0.2, 0, Math.PI); c.closePath(); c.fillStyle = tinta; c.fill();
    ppCaraDisco(c, 0, r * 0.11, r * 0.1, r * 0.06, '#ff7a9a');
  },
  o: (c, r, tinta) => ppCaraDisco(c, 0, r * 0.04, r * 0.09, r * 0.11, tinta),
  lengua: (c, r, tinta) => {
    PP_CARA_BOCAS.sonrisa(c, r, tinta);
    c.beginPath(); c.arc(r * 0.06, r * 0.12, r * 0.09, 0, Math.PI); c.closePath(); c.fillStyle = '#ff7a9a'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  gato: (c, r, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraArco(c, -r * 0.1, 0, r * 0.1, 0, 1); ppCaraArco(c, r * 0.1, 0, r * 0.1, 0, 1); },
  linea: (c, r, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraLinea(c, [[-r * 0.1, r * 0.06], [r * 0.1, r * 0.06]]); },
  onda: (c, r, tinta) => { ppCaraTrazo(c, r, 0.08, tinta); ppCaraLinea(c, [[-r * 0.2, r * 0.08], [-r * 0.1, 0], [0, r * 0.08], [r * 0.1, 0], [r * 0.2, r * 0.08]]); },
  punto: (c, r, tinta) => ppCaraDisco(c, 0, r * 0.06, r * 0.07, r * 0.05, tinta),
  puchero: (c, r, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, 0, r * 0.2, r * 0.14, 1.2, 1.8); },
  beso: (c, r, tinta) => { ppCaraTrazo(c, r, 0.08, tinta); ppCaraArco(c, 0, 0, r * 0.06, 1.5, 2.5); ppCaraArco(c, 0, r * 0.12, r * 0.06, 1.5, 2.5); },
});
// k va de 0 a 1 en bucle (lo que sube y se desvanece)
const PP_CARA_EXTRAS = Object.freeze({
  z: (c, r, k, tinta) => ppCaritaZ(c, r, k),
  rubor: (c, r, k, tinta) => { ppCaraDisco(c, -r * 0.62, r * 0.22, r * 0.26, r * 0.16, 'rgba(255,90,130,0.5)'); ppCaraDisco(c, r * 0.62, r * 0.22, r * 0.26, r * 0.16, 'rgba(255,90,130,0.5)'); },
  brillo: (c, r, k, tinta) => {
    const s = r * 0.14 * (0.6 + 0.4 * Math.sin(k * Math.PI * 2)), x = r * 0.7, y = -r * 0.55;
    c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.3, y - s * 0.3); c.lineTo(x + s, y); c.lineTo(x + s * 0.3, y + s * 0.3);
    c.lineTo(x, y + s); c.lineTo(x - s * 0.3, y + s * 0.3); c.lineTo(x - s, y); c.lineTo(x - s * 0.3, y - s * 0.3); c.closePath(); c.fillStyle = '#fff'; c.fill();
  },
  gota: (c, r, k, tinta) => {
    const x = r * 0.72, y = -r * 0.3, s = r * 0.12;
    c.beginPath(); c.moveTo(x, y - s * 1.6); c.quadraticCurveTo(x + s * 1.3, y + s * 0.4, x, y + s); c.quadraticCurveTo(x - s * 1.3, y + s * 0.4, x, y - s * 1.6);
    c.fillStyle = '#9adfff'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  pompa: (c, r, k, tinta) => {
    const s = r * (0.1 + 0.14 * (0.5 + 0.5 * Math.sin(k * Math.PI * 2)));
    c.beginPath(); c.arc(r * 0.3 + s, r * 0.34, s, 0, Math.PI * 2); c.fillStyle = 'rgba(225,246,255,0.92)'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  nota: (c, r, k, tinta) => {
    const x = r * 0.6 + k * r * 0.15, y = -r * 0.3 - k * r * 0.5, s = r * 0.1;
    c.save(); c.globalAlpha = 1 - k; ppCaraDisco(c, x, y, s, s * 0.8, tinta);
    ppCaraTrazo(c, r, 0.06, tinta); ppCaraLinea(c, [[x + s * 0.8, y], [x + s * 0.8, y - s * 2.6], [x + s * 2, y - s * 2]]); c.restore();
  },
});
// la cara `nombre` (de PP_CARA_PARTES) en (cx, cy) con radio r; abre = parpadeo; t = segundos; i = su burbuja (desfasa los extras);
// `tinta`, el color de los trazos (claro sobre el botón pulsado, que es oscuro)
function ppPintaCaraVariada(c, cx, cy, r, nombre, abre, t, i = 0, tinta = PP_CARA_TINTA) {
  const p = PP_CARA_PARTES[nombre];
  if (p) ppPintaCaraPartes(c, cx, cy, r, p, abre, t, i, tinta);
}
// una cara dada por sus partes p = { ojos, boca, extra }: `tablas` da cada trazo por su nombre (las de siempre o, con un pop de la
// biblioteca, las suyas además: js/comun/pops/pops-caras.js); los trazos reciben también t para los que se mueven solos
const PP_CARA_TABLAS = Object.freeze({ ojo: k => PP_CARA_OJOS[k], boca: k => PP_CARA_BOCAS[k], extra: k => PP_CARA_EXTRAS[k] });
function ppPintaCaraPartes(c, cx, cy, r, p, abre, t, i, tinta, tablas = PP_CARA_TABLAS) {
  const k = (((t * PP_CARITA.zPorSegundo + ppHashCarita(i, 0x3c)) % 1) + 1) % 1;
  c.save(); c.translate(cx + (p.tiembla ? Math.sin(t * 40) * r * 0.025 : 0), cy);   // tiembla: la que tirita de frío
  ppCaritaColoretes(c, r);
  c.save(); c.translate(0, -r * 0.08);
  for (const lado of [-1, 1]) tablas.ojo(p.ojos)(c, lado * r * 0.36, r, lado, abre, tinta, t);
  c.restore();
  c.save(); c.translate(0, r * 0.2); tablas.boca(p.boca)(c, r, tinta, t); c.restore();
  if (p.extra) tablas.extra(p.extra)(c, r, k, tinta);
  c.restore();
}

;
// Fans of Pop · Los trazos nuevos de las CARAS TEMÁTICAS de los pops de la biblioteca (tarea 708, ADR 422): ojos de planeta que tiritan,
// de diamante, de flor, de píxel; bocas que tiritan o se relamen; vaho, copos, sudor, gafas de sol, pétalos, corona… Se suman a los de
// siempre (js/comun/dibujo/caritas-variadas.js) y se buscan primero aquí. Qué caras lleva cada pop: pops-caras-temas.js. Solo dibujo.
'use strict';
const PP_POPS_TRAZOS = (() => {
  const disco = (c, x, y, rx, ry, color) => ppCaraDisco(c, x, y, rx, ry, color);
  const trazo = (c, r, g, tinta) => ppCaraTrazo(c, r, g, tinta);
  function estrella5(c, x, y, R, rIn, relleno, borde) {
    c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? rIn : R; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    c.closePath(); c.fillStyle = relleno; c.fill();
    if (borde) { c.lineWidth = Math.max(1.5, R * 0.18); c.strokeStyle = borde; c.stroke(); }
  }
  const tirita = t => Math.sin(t * 40);

  const OJOS = {
    // el planeta con su anillo, que tirita (Pepins: «ojos de planeta con frío»)
    planeta: (c, x, r, lado, abre, tinta, t = 0) => {
      const d = tirita(t) * r * 0.02;
      disco(c, x + d, 0, r * 0.19, r * 0.19, '#8fd3ff'); trazo(c, r, 0.06, tinta); c.stroke();
      disco(c, x + d - r * 0.05, -r * 0.06, r * 0.06, r * 0.06, '#fff');
      c.save(); c.translate(x + d, 0); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, r * 0.32, r * 0.09, 0, Math.PI * 0.05, Math.PI * 0.95);
      c.lineWidth = r * 0.06; c.strokeStyle = '#ffd86b'; c.stroke(); c.restore();
    },
    estrella: (c, x, r, lado, abre, tinta) => estrella5(c, x, 0, r * 0.22, r * 0.1, '#ffd23f', tinta),
    diamante: (c, x, r, lado, abre, tinta, t = 0) => {
      const s = r * 0.2; c.beginPath(); c.moveTo(x, -s); c.lineTo(x + s * 0.8, 0); c.lineTo(x, s); c.lineTo(x - s * 0.8, 0); c.closePath();
      c.fillStyle = '#7ff0e6'; c.fill(); trazo(c, r, 0.06, tinta); c.stroke();
      disco(c, x - s * 0.25, -s * 0.3, s * 0.18, s * 0.18, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(t * 5 + lado)) + ')');
    },
    corazon: (c, x, r) => {
      const s = r * 0.12; c.beginPath(); c.moveTo(x, s * 1.2);
      c.bezierCurveTo(x - s * 2, -s * 0.2, x - s * 0.8, -s * 1.6, x, -s * 0.4); c.bezierCurveTo(x + s * 0.8, -s * 1.6, x + s * 2, -s * 0.2, x, s * 1.2);
      c.fillStyle = '#ff5c8a'; c.fill();
    },
    // con ceja de escarcha
    escarcha: (c, x, r, lado, abre, tinta) => { ppCaritaOjo(c, x, 0, r * 0.2, abre, tinta); trazo(c, r, 0.06, '#bfe9ff'); ppCaraLinea(c, [[x - r * 0.17, -r * 0.27], [x + r * 0.17, -r * 0.3]]); },
    flor: (c, x, r, lado, abre, tinta, t = 0) => {
      c.save(); c.translate(x, 0); c.rotate(t * 0.8 * lado);
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; disco(c, Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12, r * 0.09, r * 0.09, '#ffb3d1'); }
      c.restore(); disco(c, x, 0, r * 0.08, r * 0.08, '#ffcf3f');
    },
    pixel: (c, x, r, lado, abre, tinta) => { const s = r * 0.18, h = s * Math.max(0.2, abre); c.fillStyle = tinta; c.fillRect(x - s / 2, -h / 2, s, h); },
    equis: (c, x, r, lado, abre, tinta) => { const s = r * 0.12; trazo(c, r, 0.09, tinta); ppCaraLinea(c, [[x - s, -s], [x + s, s]]); ppCaraLinea(c, [[x + s, -s], [x - s, s]]); },
    gafotas: (c, x, r, lado, abre, tinta) => { ppCaritaOjo(c, x, 0, r * 0.15, abre, tinta); trazo(c, r, 0.05, tinta); c.beginPath(); c.arc(x, 0, r * 0.22, 0, Math.PI * 2); c.stroke(); },
  };
  const BOCAS = {
    tirita: (c, r, tinta, t = 0) => {
      const o = tirita(t) > 0 ? r * 0.03 : 0;
      c.beginPath(); c.roundRect(-r * 0.2, -r * 0.02 + o, r * 0.4, r * 0.16, r * 0.04); c.fillStyle = '#fff'; c.fill(); trazo(c, r, 0.05, tinta); c.stroke();
      ppCaraLinea(c, [[-r * 0.2, r * 0.06 + o], [-r * 0.1, o], [0, r * 0.12 + o], [r * 0.1, o], [r * 0.2, r * 0.06 + o]]);
    },
    inflada: (c, r, tinta) => {
      disco(c, -r * 0.55, r * 0.05, r * 0.22, r * 0.2, 'rgba(255,120,150,.55)'); disco(c, r * 0.55, r * 0.05, r * 0.22, r * 0.2, 'rgba(255,120,150,.55)');
      PP_CARA_BOCAS.punto(c, r, tinta);
    },
    dientes: (c, r, tinta) => { c.beginPath(); c.arc(0, -r * 0.02, r * 0.22, 0, Math.PI); c.closePath(); c.fillStyle = '#fff'; c.fill(); trazo(c, r, 0.06, tinta); c.stroke(); },
    // se relame: la lengua asoma por un lado y va y viene
    relame: (c, r, tinta, t = 0) => {
      PP_CARA_BOCAS.sonrisa(c, r, tinta);
      const x = r * (0.1 + 0.06 * Math.sin(t * 3));
      c.beginPath(); c.arc(x, r * 0.1, r * 0.08, 0, Math.PI); c.closePath(); c.fillStyle = '#ff7a9a'; c.fill();
    },
    pixel: (c, r, tinta) => { c.fillStyle = tinta; const s = r * 0.08; for (const [x, y] of [[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 0]]) c.fillRect(x * s - s / 2, y * s - s / 2, s, s); },
  };
  const EXTRAS = {
    vaho: (c, r, k) => {
      c.save(); c.globalAlpha = 0.8 * (1 - k);
      for (let j = 0; j < 3; j++) disco(c, r * (0.25 + k * 0.5) + j * r * 0.1, r * (0.3 - k * 0.2) - j * r * 0.06, r * (0.08 + j * 0.03), r * (0.07 + j * 0.03), '#ffffff');
      c.restore();
    },
    copo: (c, r, k) => {
      c.save(); c.translate(-r * 0.62, r * 0.25); c.rotate(k * Math.PI); c.lineWidth = r * 0.04; c.strokeStyle = '#ffffff';
      for (let j = 0; j < 3; j++) { c.rotate(Math.PI / 3); ppCaraLinea(c, [[-r * 0.12, 0], [r * 0.12, 0]]); }
      c.restore();
    },
    narizroja: (c, r) => disco(c, 0, r * 0.08, r * 0.08, r * 0.07, '#ff5b5b'),
    sudor: (c, r, k, tinta) => { c.save(); c.translate(0, k * r * 0.2); c.globalAlpha = 1 - k * 0.6; PP_CARA_EXTRAS.gota(c, r, 0, tinta); c.restore(); },
    gafas: (c, r) => {
      c.save(); c.translate(0, -r * 0.08);
      for (const l of [-1, 1]) {
        c.beginPath(); c.roundRect(l * r * 0.36 - r * 0.2, -r * 0.13, r * 0.4, r * 0.26, r * 0.1); c.fillStyle = '#2b1e2e'; c.fill();
        disco(c, l * r * 0.36 - r * 0.08, -r * 0.05, r * 0.05, r * 0.03, 'rgba(255,255,255,.8)');
      }
      trazo(c, r, 0.06, '#2b1e2e'); ppCaraLinea(c, [[-r * 0.16, -r * 0.05], [r * 0.16, -r * 0.05]]); c.restore();
    },
    salpicon: (c, r, k) => {
      for (let j = 0; j < 4; j++) {
        const a = -Math.PI * (0.15 + j * 0.23), d = r * (0.75 + k * 0.35);
        c.save(); c.globalAlpha = 1 - k; disco(c, Math.cos(a) * d, Math.sin(a) * d * 0.8, r * 0.06, r * 0.08, '#8fe3ff'); c.restore();
      }
    },
    destellos: (c, r, k) => {
      for (let j = 0; j < 3; j++) {
        const f = (k + j / 3) % 1;
        c.save(); c.globalAlpha = Math.sin(f * Math.PI); estrella5(c, [-0.75, 0.75, 0.6][j] * r, [-0.5, -0.55, 0.45][j] * r, r * 0.1, r * 0.04, '#ffffff'); c.restore();
      }
    },
    eco: (c, r, k, tinta) => {
      c.save(); c.globalAlpha = 1 - k; c.fillStyle = tinta; c.font = '900 ' + (r * (0.3 + k * 0.2)) + 'px system-ui'; c.textAlign = 'center';
      c.fillText('!', r * 0.7, -r * 0.4 - k * r * 0.3); c.restore();
    },
    virutas: (c, r) => {
      const v = [[-0.62, 0.18, 0.5, '#ff6fa8'], [-0.5, 0.32, -0.4, '#7fd6ff'], [0.55, 0.2, -0.6, '#ffd23f'], [0.66, 0.34, 0.3, '#8be08b']];
      for (const [x, y, a, col] of v) { c.save(); c.translate(x * r, y * r); c.rotate(a); c.fillStyle = col; c.fillRect(-r * 0.07, -r * 0.025, r * 0.14, r * 0.05); c.restore(); }
    },
    petalo: (c, r, k) => {
      c.save(); c.globalAlpha = 1 - k; c.translate(r * (0.55 - k * 0.2), -r * 0.6 + k * r * 0.9); c.rotate(k * 4);
      disco(c, 0, 0, r * 0.1, r * 0.06, '#ffb3d1'); c.restore();
    },
    corona: (c, r) => {
      const y = -r * 0.62, s = r * 0.16; c.beginPath(); c.moveTo(-s * 1.4, y + s); c.lineTo(-s * 1.4, y - s * 0.3); c.lineTo(-s * 0.7, y + s * 0.3);
      c.lineTo(0, y - s * 0.6); c.lineTo(s * 0.7, y + s * 0.3); c.lineTo(s * 1.4, y - s * 0.3); c.lineTo(s * 1.4, y + s); c.closePath();
      c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = Math.max(1.5, r * 0.04); c.strokeStyle = '#b8860b'; c.stroke();
    },
    antenas: (c, r, k) => {
      const b = Math.sin(k * Math.PI * 2) * r * 0.04;
      for (const l of [-1, 1]) {
        c.lineWidth = Math.max(1.5, r * 0.05); c.strokeStyle = '#7be08f'; ppCaraLinea(c, [[l * r * 0.2, -r * 0.5], [l * r * 0.32 + b, -r * 0.8]]);
        disco(c, l * r * 0.32 + b, -r * 0.82, r * 0.07, r * 0.07, '#ffe066');
      }
    },
    chispa: (c, r, k) => {
      c.save(); c.globalAlpha = 1 - k; c.fillStyle = '#ffffff'; const s = r * 0.08;
      for (const [x, y] of [[0.7, -0.5], [-0.72, -0.45], [0.62, 0.42]]) c.fillRect(x * r - s / 2, y * r - s / 2 - k * r * 0.2, s, s);
      c.restore();
    },
  };
  // las tablas para ppPintaCaraPartes (js/comun/dibujo/caritas-variadas.js): primero los trazos de aquí, si no, los de siempre
  const tablas = Object.freeze({
    ojo: k => OJOS[k] || PP_CARA_OJOS[k],
    boca: k => BOCAS[k] || PP_CARA_BOCAS[k],
    extra: k => EXTRAS[k] || PP_CARA_EXTRAS[k],
  });
  const nombres = Object.freeze({ ojos: Object.keys(OJOS), bocas: Object.keys(BOCAS), extras: Object.keys(EXTRAS) });
  return Object.freeze({ tablas, nombres });
})();

;
// Fans of Pop · Qué CARAS lleva cada pop de la biblioteca (tarea 708, ADR 422; Pepins: «muchísimas y temáticas de cada mundo, como ojos
// de planeta con frío en mundos fríos»). Cada pop tiene un tema con 4 caras propias en reposo y 4 pulsado, que salen el doble de veces
// que las de siempre (PP_CARAS, js/comun/dibujo/caritas-variadas.js). Una cara es { ojos, boca, extra, tiembla }; los trazos nuevos, en
// pops-caras.js. Dominio puro: sin reloj ni azar (la elección sale de la casilla y del nivel).
'use strict';
const PP_POPS_CARAS = (() => {
  const c = (ojos, boca, extra = null, tiembla = false) => Object.freeze({ ojos, boca, extra, tiembla });
  const TEMAS = {
    dulce: { reposo: [c('corazon', 'relame', 'virutas'), c('estrella', 'lengua', 'rubor'), c('feliz', 'relame'), c('grande', 'gato', 'virutas')],
      pulsada: [c('apretado', 'inflada'), c('corazon', 'beso'), c('dormido', 'relame', 'z'), c('espiral', 'lengua', 'virutas')] },
    agua: { reposo: [c('punto', 'sonrisa', 'gafas'), c('estrella', 'abierta'), c('guino', 'gato', 'salpicon'), c('grande', 'o', 'pompa')],
      pulsada: [c('apretado', 'inflada'), c('redondo', 'o', 'salpicon'), c('dormido', 'punto', 'pompa'), c('espiral', 'onda')] },
    frio: { reposo: [c('planeta', 'tirita', null, true), c('punto', 'sonrisa', 'narizroja'), c('feliz', 'o', 'vaho'), c('escarcha', 'gato', 'copo')],
      pulsada: [c('apretado', 'o', 'vaho'), c('dormido', 'tirita', null, true), c('escarcha', 'linea', 'copo'), c('planeta', 'onda', 'narizroja', true)] },
    espacio: { reposo: [c('planeta', 'o'), c('estrella', 'abierta', 'destellos'), c('grande', 'sonrisa', 'antenas'), c('estrella', 'gato', 'antenas')],
      pulsada: [c('espiral', 'onda', 'destellos'), c('planeta', 'tirita', null, true), c('redondo', 'o', 'antenas'), c('apretado', 'dientes', 'destellos')] },
    campo: { reposo: [c('flor', 'sonrisa', 'rubor'), c('feliz', 'gato', 'petalo'), c('punto', 'o', 'nota'), c('flor', 'abierta')],
      pulsada: [c('dormido', 'punto', 'petalo'), c('apretado', 'inflada', 'rubor'), c('flor', 'beso'), c('espiral', 'onda', 'petalo')] },
    calor: { reposo: [c('punto', 'sonrisa', 'gafas'), c('feliz', 'lengua', 'sudor'), c('corazon', 'abierta'), c('guino', 'gato', 'sudor')],
      pulsada: [c('apretado', 'dientes', 'sudor'), c('espiral', 'lengua', 'sudor'), c('dormido', 'o', 'z'), c('redondo', 'o', 'gota')] },
    brillo: { reposo: [c('diamante', 'sonrisa', 'destellos'), c('grande', 'abierta', 'brillo'), c('corazon', 'gato'), c('redondo', 'o', 'eco')],
      pulsada: [c('apretado', 'dientes', 'destellos'), c('diamante', 'o'), c('redondo', 'onda', 'gota'), c('feliz', 'abierta', 'eco')] },
    sabio: { reposo: [c('gafotas', 'sonrisa'), c('gafotas', 'o', 'nota'), c('punto', 'sonrisa', 'corona'), c('guino', 'gato', 'corona')],
      pulsada: [c('gafotas', 'linea', 'z'), c('dormido', 'punto', 'corona'), c('apretado', 'inflada'), c('gafotas', 'onda', 'gota')] },
    pixel: { reposo: [c('pixel', 'pixel'), c('pixel', 'sonrisa', 'chispa'), c('estrella', 'abierta', 'chispa'), c('guino', 'pixel')],
      pulsada: [c('equis', 'pixel'), c('equis', 'o', 'chispa'), c('espiral', 'onda', 'chispa'), c('apretado', 'pixel')] },
    fiesta: { reposo: [c('estrella', 'abierta', 'destellos'), c('feliz', 'lengua', 'nota'), c('corazon', 'sonrisa', 'virutas'), c('guino', 'gato', 'nota')],
      pulsada: [c('apretado', 'abierta', 'destellos'), c('espiral', 'onda'), c('feliz', 'abierta', 'nota'), c('redondo', 'o', 'virutas')] },
  };
  const POR_TEMA = {
    dulce: ['pasteleria', 'heladeria', 'macaron', 'helado'],
    agua: ['playa', 'mar', 'lago', 'cascada'],
    frio: ['aurora', 'cometa'],
    espacio: ['espacio', 'nebulosa', 'anillos', 'meteoritos', 'estacion', 'asteroides', 'agujeros', 'galaxia', 'estrellas', 'portal'],
    campo: ['boton', 'bosque', 'cerezos', 'prado', 'molinos', 'huerto', 'girasoles', 'lavanda', 'mirador', 'nubes', 'puente', 'colmena'],
    calor: ['desierto', 'volcan', 'selva'],
    brillo: ['cueva', 'tesoro'],
    sabio: ['biblioteca', 'castillo'],
    pixel: ['arcade'],
    fiesta: ['feria', 'juguetes', 'liso', 'navidad'],
  };
  const TEMA_DE = Object.freeze(Object.fromEntries(Object.entries(POR_TEMA).flatMap(([t, ids]) => ids.map(id => [id, t]))));
  Object.values(TEMAS).forEach(Object.freeze);

  // un número de 0 a 1 fijo para (casilla, nivel, sal): el mismo reparto en cada fotograma
  function hash(i, semilla, sal) {
    let h = Math.imul((i | 0) + 0x9e37, 0x85ebca6b) ^ Math.imul((semilla | 0) + sal, 0xc2b2ae35);
    h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }

  // las piezas sueltas (ojos, bocas, extras) de un lado de la cara: las de las caras del tema y las de siempre de ese lado
  function piezas(propias, siempre) {
    const caras = [...(propias || []), ...siempre], sin = l => [...new Set(l)];
    return { ojos: sin(caras.map(k => k.ojos)), bocas: sin(caras.map(k => k.boca)), extras: [null, ...sin(caras.map(k => k.extra).filter(Boolean))] };
  }
  const toma = (lista, i, semilla, sal) => lista[Math.floor(hash(i, semilla, sal) * lista.length)];

  // la cara de la casilla i en el nivel `semilla` con el pop `id`: `estado` 'despierta' (levantada) o 'dormida' (pulsada).
  // Devuelve sus partes. Pepins (13-12-2026): «muy muy variadas y diferentes en cada pantalla»: un tercio, las del tema; otro, las de
  // siempre (PP_CARA_PARTES); y el resto, una cara nueva armada con ojos, boca y extra sueltos de esas mismas (cientos de mezclas por nivel)
  function elige(id, estado, i, semilla, base = PP_CARAS, partes = PP_CARA_PARTES) {
    const lado = estado === 'despierta' ? 'reposo' : 'pulsada', tema = TEMAS[TEMA_DE[id]], propias = tema && tema[lado];
    const siempre = base[estado === 'despierta' ? 'despierta' : 'dormida'].map(k => partes[k]);
    const dado = hash(i, semilla, 0x51);
    if (propias && dado < 1 / 3) return toma(propias, i, semilla, 0x2b);
    if (dado < 2 / 3) return toma(siempre, i, semilla, 0x77);
    const P = piezas(propias, siempre), ojos = toma(P.ojos, i, semilla, 0x13);
    return Object.freeze({ ojos, boca: toma(P.bocas, i, semilla, 0x29), extra: toma(P.extras, i, semilla, 0x3d), tiembla: ojos === 'planeta' });
  }

  return Object.freeze({ TEMAS: Object.freeze(TEMAS), TEMA_DE, elige });
})();

;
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
  });
  const temaDe = id => PP_POPS_CARAS.TEMA_DE[id];

  // el nombre de cada sonido, para elegirlo en la pestaña Pops (tarea 863)
  const NOMBRES = Object.freeze({ dulce: 'Dulce', agua: 'Burbuja', frio: 'Cristal', espacio: 'Espacial', campo: 'Pradera', calor: 'Volcán',
    brillo: 'Campanita', sabio: 'Libro', pixel: 'Píxel', fiesta: 'Fiesta' });

  // el tema que suena: el del pop prestado de la portada (tarea 850: suena como él), si no el sonido elegido (863), si no el del pop puesto
  function temaAhora(id) {
    const elegido = PP_POPS_JUEGO.sonido();
    if (PP_POPS_JUEGO.prestadoAhora() || !TIMBRES[elegido]) return id && temaDe(id);
    return elegido;
  }
  // suena con la nota `nota` (multiplicador de la escala) el tema de ahora; false si no hay ninguno. Se afina con el pop que lleves (o,
  // sin pop, con el nombre del tema)
  function suena(nota) {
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

  return Object.freeze({ COLORES, TIMBRES, NOMBRES, afinado, suena, prueba, colores });
})();

;
// Fans of Pop · La BIBLIOTECA DE POPS en pantalla (tarea 708, ADR 422; Pepins: «muy bonito, cozy, kawaii, flocked»): la rejilla de los 44
// pops con su contador «N de 44», la barrita del cofre, las estrellas de maestría y el marco dorado. Sale en la pestaña «Pops» de la tienda
// y desde el perfil. Tocar uno que tienes te lo pone (y suena como él); uno que falta dice dónde se gana. Estilo en css/pops.css.
// Las ventanas de «¡Pop nuevo!», «¡Tu pop brilla!» y el cofre están en pops-ventanas.js.
'use strict';
const PP_POPS_VISTA = (() => {
  const R = PP_POPS_R, J = PP_POPS_JUEGO;
  const CLASICOS = { liso: 'Liso', boton: 'Botón', macaron: 'Macaron', helado: 'Helado' };
  const dato = id => PP_POPS.find(p => p.id === id);
  const ESPECIALES = { navidad: 'Bola de Navidad' };   // los de evento (tipo 'especial'), sin mundo
  const nombre = id => (CLASICOS[id] ? tr(CLASICOS[id]) : ESPECIALES[id] ? tr(ESPECIALES[id]) : tr(PP_MUNDOS[dato(id).mundo].nombre));
  const pista = id => (dato(id).tipo === 'especial' ? tr('Premio del Mundo de Nieve') : tr('Gana el mundo {n}', { n: dato(id).mundo + 1 }));

  // el pop `id` con una cara al azar de su tema en un lienzo de `lado` px (a doble resolución); `falta`: sin tenerlo, en sombra
  function pinta(cv, id, falta, k) {
    const c = cv.getContext('2d'), L = cv.width;
    c.clearRect(0, 0, L, L);
    if (!ppDibujaEn(c, R.sprite(id, 'arriba'), L / 2, L / 2, L * 0.92, true)) return;
    if (falta) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(214,140,170,0.9)'; c.fillRect(0, 0, L, L); c.globalCompositeOperation = 'source-over'; return; }
    const tinta = R.tintaClara(id, PP_POPS) ? '#ffeef3' : PP_CARA_TINTA;
    ppPintaCaraPartes(c, L / 2, L / 2 + L * 0.02, L * 0.3, PP_POPS_CARAS.elige(id, 'despierta', k, 7), 1, 0.4, k, tinta, PP_POPS_TRAZOS.tablas);
    if (J.brillante(id)) PP_POPS_BRILLO.pinta(c, L / 2, L / 2 + 4, L * 0.4, k, 1, 0.1, id);
  }
  function muestra(id, lado, falta = false, k = 0) {
    const cv = document.createElement('canvas'); cv.width = cv.height = lado * 2; cv.style.width = cv.style.height = lado + 'px';
    cv.className = 'pp-pop-dibujo'; cv.style.animationDelay = (-(k % 7) * 0.35) + 's';   // cada uno bota a su ritmo
    pinta(cv, id, falta, k);
    J.carga(id, ['arriba']).then(() => pinta(cv, id, falta, k));
    return cv;
  }

  // las 3 estrellas de maestría (llenas las ganadas)
  function estrellas(id) {
    const n = R.maestria(J.estado(), id, PP_CFG.pops.maestria);
    return `<span class="pp-pop-est">${[1, 2, 3].map(e => `<i class="${e <= n ? 'pp-on' : ''}"></i>`).join('')}</span>`;
  }

  function carta(id, k, repinta) {
    const E = J.estado(), tiene = !!E.tiene[id], puesto = E.puesta === id, oro = tiene && R.dorado(E, id, PP_CFG.pops.maestria);
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-pop-carta' + (tiene ? '' : ' pp-pop-falta') + (puesto ? ' pp-pop-puesto' : '') + (oro ? ' pp-pop-oro' : '');
    b.appendChild(muestra(id, 64, !tiene, k));
    b.insertAdjacentHTML('beforeend', `<span class="pp-pop-nombre">${ppEsc(nombre(id))}</span>${tiene ? estrellas(id) : `<small>${ppEsc(pista(id))}</small>`}${puesto ? `<b class="pp-pop-marca">${tr('Puesto')}</b>` : ''}`);
    b.onclick = () => {
      if (!tiene) { play('select'); ppFlota(pista(id), 270, 300, '#e0558f'); return; }
      if (!R.conArte(id)) { play('select'); ppFlota(tr('Su dibujo llega pronto'), 270, 300, '#e0558f'); return; }   // sin arte aún (`arte: false`)
      J.pon(id); play('ppPopTablero', k); repinta();
    };
    return b;
  }
  // «Uno por mundo»: sin pop puesto, cada mundo con el suyo de siempre
  function cartaMundo(repinta) {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-pop-carta pp-pop-mundo' + (J.estado().puesta ? '' : ' pp-pop-puesto');
    b.innerHTML = `<span class="pp-pop-mundos"><i></i><i></i><i></i></span><span class="pp-pop-nombre">${tr('Uno por mundo')}</span><small>${tr('El de cada mundo')}</small>${J.estado().puesta ? '' : `<b class="pp-pop-marca">${tr('Puesto')}</b>`}`;
    b.onclick = () => { J.pon(null); play('select'); repinta(); };
    return b;
  }

  // la cabecera: «N de 44» con su barrita y cuánto falta para el siguiente cofre
  function cabecera() {
    const E = J.estado(), n = R.cuenta(E), cada = PP_CFG.pops.cofreCada, sinLiso = n.tiene - 1, hacia = sinLiso % cada;
    const listo = J.cofres() > 0;
    return `<div class="pp-pops-cab"><div class="pp-pops-cuenta"><b>${tr('{n} de {t}', { n: n.tiene, t: n.total })}</b>
      <span class="pp-pops-barra"><i style="width:${Math.round(n.tiene / n.total * 100)}%"></i></span></div>
      <div class="pp-pops-cofre${listo ? ' pp-listo' : ''}">${ppIcono('i-cofre', 30)}<span>${listo ? tr('¡Cofre listo!') : tr('Cofre: {n} de {t}', { n: hacia, t: cada })}</span></div></div>`;
  }

  // la fila «Sonido al hacer pop» (tarea 863): «El de tu pop» y un botón por sonido; los que aún no tienes, apagados y con borde de puntos. Tocar uno lo hace
  // sonar y lo pone
  function filaSonido(repinta) {
    const f = document.createElement('div'); f.className = 'pp-pops-sonido';
    f.innerHTML = `<b>${tr('Sonido al hacer pop')}</b>`;
    const fila = document.createElement('div'); fila.className = 'pp-pops-sonidos'; f.appendChild(fila);
    const tienes = J.sonidos(), elegido = J.sonido(), N = PP_POPS_REVENTAR.NOMBRES;
    const boton = (txt, clase, toca) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pops-son ' + clase; b.textContent = txt;
      if (toca) b.onclick = toca; else b.disabled = true;
      fila.appendChild(b);
    };
    boton(tr('El de tu pop'), elegido ? '' : 'pp-puesto', () => { J.ponSonido(null); play('ppPopTablero', 2); repinta(); });
    Object.keys(N).forEach(t => {
      if (!tienes.includes(t)) return boton(tr(N[t]), 'pp-cerrado');
      boton(tr(N[t]), elegido === t ? 'pp-puesto' : '', () => { J.ponSonido(t); PP_POPS_REVENTAR.prueba(t); repinta(); });
    });
    return f;
  }

  // la biblioteca dentro de `caja`; `repinta` la vuelve a pintar entera (tras poner un pop o abrir el cofre)
  function pintaEn(caja, repinta) {
    caja.insertAdjacentHTML('beforeend', cabecera());
    const cofre = caja.querySelector('.pp-pops-cofre.pp-listo');
    if (cofre) cofre.onclick = () => PP_POPS_VENTANAS.cofre(repinta);
    caja.appendChild(filaSonido(repinta));
    const rej = document.createElement('div'); rej.className = 'pp-pops-rejilla';
    rej.appendChild(cartaMundo(repinta));
    PP_POPS.forEach((p, k) => rej.appendChild(carta(p.id, k, repinta)));
    caja.appendChild(rej);
    ppTutorial('popsBiblioteca');
  }

  // la pestaña «Pops» de la tienda (PP_TIENDA_PESTANAS, js/comun/tienda/tienda-venta.js)
  const tienda = (tarjeta, caja) => pintaEn(caja, () => ppTienda());

  // la biblioteca en su ventana (desde el perfil); VOLVER lleva a `vuelta`
  function ventana(vuelta) {
    const t = ppAbre(`<h2>${tr('Mis pops')}</h2>`, true); t.classList.add('pp-pops-ventana');
    const caja = document.createElement('div'); caja.className = 'pp-packs pp-pops-caja'; t.appendChild(caja);
    pintaEn(caja, () => ventana(vuelta));
    ppBotonVolver(t, () => { ppCierra(); if (vuelta) vuelta(); });
  }

  // el botón del perfil: «Mis pops N de 43»
  function botonPerfil(vuelta) {
    const n = R.cuenta(J.estado()), b = document.createElement('button'); b.type = 'button'; b.className = 'pp-btn2 pp-pops-boton';
    b.textContent = tr('Mis pops: {n} de {t}', { n: n.tiene, t: n.total });
    b.onclick = () => { play('select'); ventana(vuelta); };
    return b;
  }

  return Object.freeze({ nombre, muestra, tienda, ventana, botonPerfil });
})();

;
// Fans of Pop · Las VENTANAS de la biblioteca de pops (tarea 708, ADR 422): «¡Pop nuevo!» al volver al camino tras ganar un mundo,
// «¡Tu pop brilla!» con todas las estrellas de su camino y el cofre de cada 5 pops. Salen solas al llegar al camino (ppAlLlegarAlCamino,
// js/comun/pase/pase.js) y, al cerrarlas, el camino sigue con lo que tocara. Lola lo explica la primera vez (PP_TUTO.popNuevo).
'use strict';
const PP_POPS_VENTANAS = (() => {
  const R = PP_POPS_R, J = PP_POPS_JUEGO, V = () => PP_POPS_VISTA;
  const sigue = () => { ppCierra(); ppAlLlegarAlCamino(); };

  // un pop grande que bota, con su nombre
  function grande(id, k = 0) {
    const d = document.createElement('div'); d.className = 'pp-pop-grande';
    d.appendChild(V().muestra(id, 132, false, k));
    d.insertAdjacentHTML('beforeend', `<span class="pp-pop-nombre">${ppEsc(V().nombre(id))}</span>`);
    return d;
  }

  // ¡Pop nuevo! con uno (grande, «¡PONÉRMELO!») o varios (tocar uno para ponértelo)
  function nuevos(ids) {
    J.marcaVistos(ids, 'vistos');
    const varios = ids.length > 1;
    const t = ppAbre(`<h2>${varios ? tr('¡{n} pops nuevos!', { n: ids.length }) : tr('¡Pop nuevo!')}</h2>`);
    t.classList.add('pp-pops-nuevo');
    const fila = document.createElement('div'); fila.className = 'pp-pops-fila' + (varios ? ' pp-pops-varios' : '');
    ids.forEach((id, k) => {
      const g = grande(id, k);
      if (varios) { g.classList.add('pp-pop-elige'); g.onclick = () => { J.pon(id); play('ppPopTablero', k); sigue(); }; }
      fila.appendChild(g);
    });
    t.appendChild(fila);
    if (varios) t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Toca uno para ponértelo.')}</p>`);
    else t.appendChild(ppBoton(tr('¡PONÉRMELO!'), 'pp-btn', () => { J.pon(ids[0]); play('ppPopTablero', 3); sigue(); }));
    t.appendChild(ppBoton(tr('LUEGO'), 'pp-btn2', sigue));
    play('ppPremio'); ppVibra([20, 30, 20]);
    ppTutorial('popNuevo');
  }

  function brilla(ids) {
    J.marcaVistos(ids, 'brilloVisto');
    const t = ppAbre(`<h2>${tr('¡Tu pop brilla!')}</h2><p class="pp-sub">${tr('Todas las estrellas de su camino.')}</p>`);
    t.classList.add('pp-pops-nuevo');
    const fila = document.createElement('div'); fila.className = 'pp-pops-fila';
    ids.forEach((id, k) => fila.appendChild(grande(id, k)));
    t.appendChild(fila);
    t.appendChild(ppBoton(tr('¡QUÉ BONITO!'), 'pp-btn', sigue));
    play('ppPremio');
  }

  // el cofre de pops: su premio y ¡RECOGER!; `luego` repinta lo de debajo (la biblioteca) o sigue en el camino
  function cofre(luego = sigue) {
    const t = ppAbre(`<h2>${tr('¡Cofre de pops!')}</h2><div class="pp-cofre">${ppIcono('i-cofre', 96)}</div>
      <p class="pp-sub">${tr('Por cada {n} pops que consigues.', { n: PP_CFG.pops.cofreCada })}</p>${ppPremioCandyHtml(PP_CFG.pops.cofre, 34)}`);
    t.classList.add('pp-pops-nuevo');
    t.appendChild(ppBoton(tr('¡RECOGER!'), 'pp-btn', () => { if (J.abreCofre()) { play('ppPremio'); ppVibra([20, 30, 20]); } luego(); }));
  }

  // al llegar al camino: pone la biblioteca al día y enseña lo que haya (una ventana cada vez). Devuelve si abrió una
  function alLlegar() {
    if (!J.activo()) return false;
    J.alDia();
    const E = J.estado(), nuevosIds = R.porVer(E), brillos = R.brilloPorVer(E);
    if (nuevosIds.length) { nuevos(nuevosIds.slice(0, 6)); return true; }   // más de 6: el resto, la próxima vez
    if (brillos.length) { brilla(brillos); return true; }
    if (J.cofres() > 0) { cofre(); return true; }
    return false;
  }

  return Object.freeze({ alLlegar, cofre });
})();

;
// Fans of Pop · la CÁMARA de un tablero con zoom (dominio puro; sacada de la de la raid, tarea 448, para que también la use el tablero normal
// de los mundos grandes, tarea 152 nodo A15): las cuentas para mirar un tablero de burbujas por una ventana con zoom y arrastre.
// · cámara = { x, y, z }: (x, y) es el punto del tablero (en burbujas, con decimales) que queda en el centro de la ventana; z = píxeles por burbuja.
// · vista  = { x, y, w, h }: la ventana en píxeles de diseño. · zona = { x, y, lado }: el trozo del tablero que se puede mirar.
// Nada se cambia en el sitio: cada función devuelve una cámara nueva. Sin reloj, azar, DOM ni PP_CFG.
'use strict';
const PP_CAMARA = (() => {
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));

  // el zoom más lejano: la zona entera cabe a lo ancho y a lo alto
  const zMin = (vista, zona) => Math.min(vista.w, vista.h) / zona.lado;
  // centra un eje: si la ventana ve más que la zona, al centro de la zona; si no, sin salirse
  function eje(c, medio, desde, lado) {
    if (medio * 2 >= lado) return desde + lado / 2;
    return entre(c, desde + medio, desde + lado - medio);
  }
  // deja la cámara dentro de lo permitido: zoom entre el más lejano y zMax, y sin enseñar nada de fuera de la zona si se puede evitar
  function limita(cam, vista, zona, zMax) {
    const z = entre(cam.z, zMin(vista, zona), Math.max(zMax, zMin(vista, zona)));
    return Object.freeze({
      x: eje(cam.x, vista.w / z / 2, zona.x, zona.lado),
      y: eje(cam.y, vista.h / z / 2, zona.y, zona.lado),
      z,
    });
  }
  // la cámara que enseña la zona entera
  const entera = (vista, zona) => Object.freeze({ x: zona.x + zona.lado / 2, y: zona.y + zona.lado / 2, z: zMin(vista, zona) });
  // arrastrar: el dedo se mueve (dx, dy) píxeles y el tablero le sigue
  const mueve = (cam, dx, dy) => Object.freeze({ x: cam.x - dx / cam.z, y: cam.y - dy / cam.z, z: cam.z });
  // del píxel (px, py) de la pantalla al punto del tablero (con decimales)
  function aTablero(cam, vista, px, py) {
    return [cam.x + (px - vista.x - vista.w / 2) / cam.z, cam.y + (py - vista.y - vista.h / 2) / cam.z];
  }
  // del punto del tablero al píxel de la pantalla
  function aPantalla(cam, vista, bx, by) {
    return [vista.x + vista.w / 2 + (bx - cam.x) * cam.z, vista.y + vista.h / 2 + (by - cam.y) * cam.z];
  }
  // la burbuja que hay bajo el píxel: [x, y] enteros, o null si cae fuera de la zona o de la ventana
  function celdaEn(cam, vista, zona, px, py) {
    if (px < vista.x || py < vista.y || px >= vista.x + vista.w || py >= vista.y + vista.h) return null;
    const [bx, by] = aTablero(cam, vista, px, py);
    const x = Math.floor(bx), y = Math.floor(by);
    if (x < zona.x || y < zona.y || x >= zona.x + zona.lado || y >= zona.y + zona.lado) return null;
    return [x, y];
  }
  // cambia el zoom a `z` dejando quieto el punto del tablero que hay bajo el píxel (px, py): acercar donde se toca o se pellizca
  function zoomEn(cam, vista, px, py, z) {
    const [bx, by] = aTablero(cam, vista, px, py);
    return Object.freeze({ x: bx - (px - vista.x - vista.w / 2) / z, y: by - (py - vista.y - vista.h / 2) / z, z });
  }
  // las burbujas a la vista, recortadas a la zona: { x0, y0, x1, y1 } con x1 e y1 sin incluir
  function visibles(cam, vista, zona) {
    const mw = vista.w / cam.z / 2, mh = vista.h / cam.z / 2;
    return Object.freeze({
      x0: entre(Math.floor(cam.x - mw), zona.x, zona.x + zona.lado),
      y0: entre(Math.floor(cam.y - mh), zona.y, zona.y + zona.lado),
      x1: entre(Math.ceil(cam.x + mw), zona.x, zona.x + zona.lado),
      y1: entre(Math.ceil(cam.y + mh), zona.y, zona.y + zona.lado),
    });
  }
  // un paso de una cámara a otra (k de 0 a 1), para los acercamientos animados
  const mezcla = (a, b, k) => Object.freeze({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z * Math.pow(b.z / a.z, k) });

  return Object.freeze({ zMin, limita, entera, mueve, aTablero, aPantalla, celdaEn, zoomEn, visibles, mezcla });
})();
if (typeof module !== 'undefined') module.exports = PP_CAMARA;

;
// Fans of Pop · los GESTOS sobre un tablero con zoom (aplicación; nacieron en la raid, tarea 448, y los comparte el tablero normal de los mundos grandes, tarea 152): convierte los dedos sobre el tablero en tres cosas: TOCAR (un dedo que baja y
// sube sin moverse apenas y pronto), ARRASTRAR (un dedo que se mueve) y PELLIZCAR (dos dedos que se juntan o se separan; el tablero sigue además
// al punto medio). Sin DOM ni reloj: la pantalla le pasa cada dedo con su número, su sitio en píxeles de diseño y la hora en ms.
// · crea({ alTocar(x, y), alArrastrar(dx, dy), alPellizcar(x, y, factor) }, { holgura, toqueMs }) → { abajo(id, x, y, t), mueve(id, x, y),
//   arriba(id, t), suelta(), dedos() }.
'use strict';
const PP_GESTOS = (() => {
  function crea({ alTocar, alArrastrar, alPellizcar }, { holgura = 12, toqueMs = 450 } = {}) {
    const dedos = new Map();   // id → { x, y }
    let gesto = null;          // el toque en curso: { id, x0, y0, t0, movido }
    const separa = () => { const [a, b] = [...dedos.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; };
    let antes = null;          // con dos dedos: la separación y el punto medio de la última vez

    function abajo(id, x, y, t) {
      dedos.set(id, { x, y });
      if (dedos.size === 1) gesto = { id, x0: x, y0: y, t0: t, movido: false };
      else { if (gesto) gesto.movido = true; antes = dedos.size === 2 ? separa() : null; }   // con el segundo dedo ya no es un toque
    }
    function unDedo(d, x, y) {
      const dx = x - d.x, dy = y - d.y;
      if (gesto && !gesto.movido && Math.hypot(x - gesto.x0, y - gesto.y0) > holgura) gesto.movido = true;
      if (!gesto || gesto.movido) alArrastrar(dx, dy);   // sin gesto: el dedo que queda tras un pellizco sigue arrastrando
      return !gesto || gesto.movido;   // mientras no se ha movido de verdad, el dedo no «gasta» su sitio (el arrastre empieza suave)
    }
    function dosDedos() {
      const ahora = separa();
      if (antes && antes.d > 0 && ahora.d > 0) { alArrastrar(ahora.mx - antes.mx, ahora.my - antes.my); alPellizcar(ahora.mx, ahora.my, ahora.d / antes.d); }
      antes = ahora;
    }
    function mueve(id, x, y) {
      const d = dedos.get(id);
      if (!d) return;
      if (dedos.size === 1) { if (unDedo(d, x, y)) { d.x = x; d.y = y; } return; }
      d.x = x; d.y = y;
      if (dedos.size === 2) dosDedos();
    }
    function arriba(id, t) {
      const estaba = dedos.delete(id);
      antes = null;
      if (!estaba || !gesto || gesto.id !== id) { if (!dedos.size) gesto = null; return; }
      const g = gesto;
      gesto = null;
      if (!g.movido && t - g.t0 <= toqueMs) alTocar(g.x0, g.y0);
    }
    function suelta() { dedos.clear(); gesto = null; antes = null; }
    return Object.freeze({ abajo, mueve, arriba, suelta, dedos: () => dedos.size });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_GESTOS;

;
// Fans of Pop · el ZOOM del tablero normal, sus reglas (dominio puro; tarea 152, nodo A15, boceto aprobado por Pepins el 03-12-2026:
// https://claude.ai/artifact/AKSZxnp1SShFrMV2x6MVLm). Los tableros de 7x7 o más (región 2) se miran por la ventana de siempre con zoom:
// al empezar se ven enteros, dos dedos acercan, uno arrastrando se mueve y un toque sin arrastrar hace pop. De cerca, cada burbuja
// mide como mucho CELDA_CERCA píxeles de pantalla. Las cuentas de la cámara son las de PP_CAMARA (js/comun/zoom/camara.js).
// · base = la geometría del tablero sin zoom ({ n, x, y, lado, celda }, ppGeomBase de js/comun/dibujo/pintar.js).
// Sin reloj, azar, DOM, PP_CFG ni estado: cada función devuelve algo nuevo.
'use strict';
const PP_ZOOM_REGLAS = (() => {
  const CAM = PP_CAMARA;   // js/comun/zoom/camara.js, cargado antes (en Node, con cargar-js)
  const LADO_MIN = 7;          // desde 7x7 hay zoom (tarea 571); los de 6x6 o menos se ven siempre enteros
  const CELDA_CERCA = 64;      // de cerca, la burbuja mide unos 64 píxeles de pantalla, como en el boceto
  const MINI = 84, MARGEN = 10;   // el cuadrito que dice qué parte se ve: abajo a la derecha de la ventana
  const BORDE = 34;            // lo que asoma la bandeja alrededor de las burbujas (ppPintaTablero la pinta 34 más ancha)

  const usa = n => n >= LADO_MIN;
  const vista = base => ({ x: base.x, y: base.y, w: base.lado, h: base.lado });
  const zona = n => ({ x: 0, y: 0, lado: n });
  // el zoom más cercano, en píxeles de diseño por burbuja (escala = píxeles de pantalla por píxel de diseño); nunca menos que «entero»
  const zMax = (base, escala) => Math.max(base.celda, CELDA_CERCA / Math.max(escala, 0.01));
  const inicial = base => CAM.entera(vista(base), zona(base.n));
  const limita = (base, cam, escala) => CAM.limita(cam, vista(base), zona(base.n), zMax(base, escala));
  const arrastra = (base, cam, dx, dy, escala) => limita(base, CAM.mueve(cam, dx, dy), escala);
  const pellizca = (base, cam, px, py, factor, escala) => limita(base, CAM.zoomEn(cam, vista(base), px, py, cam.z * factor), escala);
  // la geometría con zoom: la misma forma que la base, con su esquina y su celda movidas
  function geom(base, cam) {
    const [x, y] = CAM.aPantalla(cam, vista(base), 0, 0);
    return { n: base.n, x, y, lado: base.n * cam.z, celda: cam.z };
  }
  const acercado = (base, cam) => cam.z > base.celda * 1.01;
  // lo que se recorta al pintar: la ventana y lo que asoma la bandeja
  const recorte = base => ({ x: base.x - BORDE, y: base.y - BORDE, w: base.lado + BORDE * 2, h: base.lado + BORDE * 2 });
  // el cuadrito y, dentro, el marco de lo que se ve (en píxeles de diseño)
  const mini = base => ({ x: base.x + base.lado - MINI - MARGEN, y: base.y + base.lado - MINI - MARGEN, lado: MINI });
  function marco(base, cam) {
    const m = mini(base), k = MINI / base.n, v = vista(base), n = base.n, cl = t => Math.min(n, Math.max(0, t));
    const [x0, y0] = CAM.aTablero(cam, v, v.x, v.y), [x1, y1] = CAM.aTablero(cam, v, v.x + v.w, v.y + v.h);
    return { x: m.x + cl(x0) * k, y: m.y + cl(y0) * k, w: (cl(x1) - cl(x0)) * k, h: (cl(y1) - cl(y0)) * k };
  }
  const enMini = (base, px, py) => { const m = mini(base); return px >= m.x && py >= m.y && px < m.x + m.lado && py < m.y + m.lado; };

  return Object.freeze({ LADO_MIN, CELDA_CERCA, usa, zMax, inicial, limita, arrastra, pellizca, geom, acercado, recorte, mini, marco, enMini });
})();
if (typeof module !== 'undefined') module.exports = PP_ZOOM_REGLAS;

;
// Fans of Pop · el ZOOM del tablero normal en la partida (adaptador; tarea 152, nodo A15): guarda la cámara del nivel en juego, le pasa los
// dedos a PP_GESTOS (tocar, arrastrar, pellizcar) y da la geometría con zoom a ppGeom (js/comun/dibujo/pintar.js), así todo lo que se pinta
// sobre el tablero (burbujas, efectos, ataques) sigue al zoom sin saberlo. Las reglas, en js/comun/zoom/zoom-reglas.js.
// Solo en la sala, con tableros de 8x8 o más y fuera de los duelos del nivel; en lo demás, ppGeom sigue igual que siempre.
'use strict';
const PP_ZOOM = (() => {
  const R = PP_ZOOM_REGLAS;
  const est = { T: null, cam: null, gestos: null };
  const escala = () => PP_V.sc || 1;

  // ¿hay zoom en el tablero de n x n que se está pintando o tocando?
  const activo = n => !!(est.T && est.cam && PP_PANT.actual === 'sala' && PP_P && PP_P.T === est.T && est.T.n === n && !est.T.nim);
  // al empezar un nivel (ppEntraEn, js/comun/partida/partida.js): el tablero entero a la vista
  function empieza(T) {
    est.T = R.usa(T.n) && !T.nim ? T : null;
    est.cam = est.T ? R.inicial(ppGeomBase(T.n)) : null;
    if (est.gestos) est.gestos.suelta();
  }
  const geom = base => (activo(base.n) ? R.geom(base, est.cam) : base);
  // al pintar el tablero con zoom, lo que se sale de su ventana no se ve
  function recorta(c, n) {
    if (!activo(n)) return;
    const r = R.recorte(ppGeomBase(n));
    c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  }
  const base = () => ppGeomBase(est.T.n);
  function toca(x, y) {
    const b0 = base();
    if (x < b0.x || y < b0.y || x >= b0.x + b0.lado || y >= b0.y + b0.lado) return;   // fuera de la ventana no hay burbujas a la vista
    if (R.acercado(base(), est.cam) && R.enMini(base(), x, y)) { est.cam = R.inicial(base()); return; }   // el cuadrito: «ver todo»
    const i = ppCeldaEn(ppGeom(est.T.n), x, y);
    if (i >= 0) ppToque(i);
  }
  const arrastra = (dx, dy) => { est.cam = R.arrastra(base(), est.cam, dx, dy, escala()); };
  const pellizca = (x, y, f) => { est.cam = R.pellizca(base(), est.cam, x, y, f, escala()); };
  const gestos = () => est.gestos || (est.gestos = PP_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca }));
  // los dedos (desde js/principal.js): devuelven true si el zoom se queda con el gesto
  function abajo(id, x, y, t) { if (!PP_P || !PP_P.T || !activo(PP_P.T.n)) return false; gestos().abajo(id, x, y, t); return true; }
  function mueve(id, x, y) { if (!est.gestos || !est.gestos.dedos()) return false; est.gestos.mueve(id, x, y); return true; }
  function arriba(id, t) { if (!est.gestos || !est.gestos.dedos()) return false; est.gestos.arriba(id, t); return true; }
  const cancela = () => { if (est.gestos) est.gestos.suelta(); };
  // la rueda (o el pellizco del panel táctil): sobre la ventana del tablero, y más zoom cuanto más gira
  function rueda(x, y, deltaY) {
    if (!PP_P || !PP_P.T || !activo(PP_P.T.n) || !deltaY) return false;
    const b0 = base();
    if (x < b0.x || y < b0.y || x >= b0.x + b0.lado || y >= b0.y + b0.lado) return false;
    pellizca(x, y, Math.exp(-Math.max(-100, Math.min(100, deltaY)) * 0.0014));
    return true;
  }
  // de cerca, el cuadrito de abajo a la derecha: el tablero en pequeño y el marco amarillo de lo que se ve (tocarlo lo enseña entero)
  function pintaMini(c) {
    if (!PP_P || !PP_P.T || !activo(PP_P.T.n) || !R.acercado(base(), est.cam)) return;
    const b = base(), m = R.mini(b), k = m.lado / b.n, T = est.T, f = R.marco(b, est.cam);
    c.save(); c.fillStyle = 'rgba(40,20,50,0.45)'; c.beginPath(); c.roundRect(m.x - 4, m.y - 4, m.lado + 8, m.lado + 8, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < T.up.length; i++) if (T.up[i] && (!T.mask || T.mask[i])) c.fillRect(m.x + (i % b.n) * k + 1, m.y + Math.floor(i / b.n) * k + 1, k - 2, k - 2);
    c.strokeStyle = '#ffd400'; c.lineWidth = 3; c.strokeRect(f.x, f.y, f.w, f.h); c.restore();
  }
  return Object.freeze({ activo, empieza, geom, recorta, abajo, mueve, arriba, cancela, rueda, pintaMini });
})();

;
// Fans of Pop · LAS COSITAS EN AGUA, las reglas (dominio: sin reloj, azar, SAVE ni dibujo; tarea 655, ADR 320). Lo que flota por el fondo
// de los mundos se mueve como en el juego de agua con aros: al inclinar el móvil se desliza hacia el lado que baja, se balancea y vuelve
// solo a su sitio. Cada cosita es un muelle en agua: la inclinación la empuja (más a las pesadas), el muelle la devuelve y el agua la frena.
// Las burbujitas pesan «al revés»: suben hacia el lado contrario, como el aire. Lo pinta js/comun/dibujo/fondo.js.
'use strict';
const PP_AGUA_REGLAS = (() => {
  // el agua que eligió Pepins (06-12-2026): empuje con el móvil a tope (px/s² del lienzo de 540), fuerza del muelle y freno del agua
  const AGUA = Object.freeze({ empuje: 600, muelle: 6, freno: 3.5 });
  const DT_MAX = 0.05, PASOS = 4;   // un fotograma lento no hace saltar nada: como mucho 50 ms, en 4 pasitos
  const QUIETA = Object.freeze({ dx: 0, dy: 0, vx: 0, vy: 0 });
  /** El peso de la cosita `i` de las que flotan (tres tamaños: la grande pesa más) y de las burbujitas (negativo: suben). */
  const pesoFigura = i => 0.8 + (i % 3) * 0.25;
  const PESO_BURBUJITA = -0.7;
  /** Unas cositas quietas en su sitio. */
  const quietas = n => Object.freeze(Array.from({ length: n }, () => QUIETA));
  function pasito(o, peso, inc, h, a) {
    const ax = a.empuje * peso * inc.x - a.muelle * o.dx - a.freno * o.vx;
    const ay = -a.empuje * peso * inc.y - a.muelle * o.dy - a.freno * o.vy;   // bajar la parte de arriba (y > 0) las lleva hacia arriba de la pantalla
    const vx = o.vx + ax * h, vy = o.vy + ay * h;
    return { dx: o.dx + vx * h, dy: o.dy + vy * h, vx, vy };
  }
  /** Avanza `dt` segundos: cositas de antes, sus pesos (función del índice), la inclinación { x, y } de -1 a 1 → cositas nuevas. */
  function avanza(cositas, peso, inc, dt, a = AGUA) {
    const h = Math.min(DT_MAX, Math.max(0, dt || 0)) / PASOS;
    return Object.freeze(cositas.map((o, i) => {
      let r = o;
      for (let k = 0; k < PASOS; k++) r = pasito(r, peso(i), inc, h, a);
      return Object.freeze(r);
    }));
  }
  return Object.freeze({ AGUA, quietas, avanza, pesoFigura, PESO_BURBUJITA });
})();

;
// Fans of Pop · REGLAS de lo que se toca alrededor del tablero (dominio; tarea 724): qué cosita del fondo hay bajo el
// dedo, cuándo suelta una moneda (con tope al día, compartido con las cositas del camino de la tarea 718), cuándo vuelve a salir, qué
// tuberías del túnel se encienden tras un toque y qué frase dice el compañero. Funciones puras: sin SAVE, reloj, azar, DOM ni dibujo
// (el día, la hora y el número al azar llegan de fuera). Lo usa js/comun/dibujo/tablero-vida.js. Nada de esto cambia los toques del nivel.
'use strict';
const PP_TABLERO_VIDA_R = Object.freeze((() => {
  const TOPE_DIA = 3, PROB = 0.35, VUELVE = 4;   // monedas al día · probabilidad de moneda por cosita · segundos hasta que la cosita vuelve
  const FRASES = Object.freeze(['¡Ese combo mola!', '¡Vamos, que tú puedes!', '¡Pop, pop, pop!', '¡Me encantan los píxeles!']);
  // la cuenta de monedas de hoy: { dia, n }; otro día empieza de cero
  const cuentaHoy = (est, hoy) => (est && est.dia === hoy ? { dia: hoy, n: est.n } : { dia: hoy, n: 0 });
  // una cosita revienta: ¿suelta moneda? `azar` en [0, 1). Devuelve la cuenta nueva y si da
  function moneda(est, hoy, azar) {
    const c = cuentaHoy(est, hoy);
    if (c.n >= TOPE_DIA || !(azar < PROB)) return { da: false, est: c };
    return { da: true, est: { dia: hoy, n: c.n + 1 } };
  }
  // la cosita más cercana bajo el dedo (x, y) de la lista `cositas` [{ k, x, y, r }], o -1
  function cositaEn(cositas, x, y) {
    let mejor = -1, d0 = Infinity;
    for (const o of cositas) {
      const d = Math.hypot(o.x - x, o.y - y);
      if (d <= o.r && d < d0) { mejor = o.k; d0 = d; }
    }
    return mejor;
  }
  // ¿se ve la cosita `k` a la hora `t`? `ocultas`: { k: hora a la que vuelve }
  const seVe = (ocultas, k, t) => !(ocultas[k] > t);
  // la reventada `k` a la hora `t`: vuelve a salir dentro de VUELVE segundos
  const revienta = (ocultas, k, t) => Object.assign({}, ocultas, { [k]: t + VUELVE });
  // tras tocar `i`: las otras puntas del túnel (`otras`, las de ppVecinasTunel) que han reventado; cada una es un cruce de i a ella
  const cruces = (i, otras, pops) => otras.filter(o => o !== i && pops.includes(o));
  // ¿el cruce de a a b va por su fila (si no, por su columna)? `n`: lado del tablero
  const porFila = (n, a, b) => Math.floor(a / n) === Math.floor(b / n);
  // la frase número `k` del compañero (da la vuelta a la lista)
  const frase = k => FRASES[((k % FRASES.length) + FRASES.length) % FRASES.length];
  const ESPERA = 8, DURA = 2.8, PISTA = '¡Toca aquí!', VECES = 3;   // y cuántas veces por nivel sale solo el que se asoma (tarea 764)
  const ESCONDIDO = '¡Aquí se esconde un compañero! Busca la burbuja arcoíris.', ESCONDIDO_NOCHE = 'En Difícil, aquí se esconde un compañero.', RESCATE = '¡Un compañero te espera en el siguiente mundo!';   // segundos sin tocar hasta que avisa · lo que dura el bocadillo · la frase de la pista
  // la burbuja que apunta la pista: la primera de la solución que queda (`sol`: Set o lista), o -1 si no hay
  const pista = sol => { for (const i of sol || []) return i; return -1; };
  // ¿lleva `ultimo` (hora del último cambio del tablero) tanto rato parado como para avisar?
  const ocioso = (t, ultimo, espera = ESPERA) => t - ultimo >= espera;
  // lo que cambia en cuanto tocas: los toques gastados, los pops reventados y lo que queda de la solución
  const firma = (toques, pops, queda) => toques + ':' + pops + ':' + queda;
  // ¿se ve aún el bocadillo que salió a la hora t0?
  const vivo = (t0, t, dura = DURA) => t >= t0 && t - t0 < dura;
  // ¿salta el compañero? cuando el combo sube y ya es de 2 o más (cuando sale el letrero)
  const salta = (antes, ahora) => ahora >= 2 && ahora > antes;
  // ¿puede el pequeño señalar con la manita la burbuja buena? Solo en los niveles normales (dif 0; 1 es Difícil y 2 Pesadilla) y
  // MANITAS veces por nivel: regalar la jugada estropeaba los retos (Pepins 15-12-2026)
  const MANITAS = 1;
  const manita = (dif, dadas) => !dif && dadas < MANITAS;
  // ¿se asoma el grande a celebrar? cuando el combo llega a CELEBRA (una vez por cadena: hasta que se rompe y vuelve a subir), con su frase
  const CELEBRA = 5, ALEGRIA = Object.freeze(['¡Combazo!', '¡Qué pasada de combo!', '¡Eso ha sido increíble!', '¡Uooo, sigue así!']);
  const celebra = (antes, ahora) => ahora >= CELEBRA && antes < CELEBRA;
  const alegria = k => ALEGRIA[((k % ALEGRIA.length) + ALEGRIA.length) % ALEGRIA.length];
  return { MANITAS, manita, CELEBRA, ALEGRIA, celebra, alegria, ESPERA, DURA, PISTA, VECES, ESCONDIDO, ESCONDIDO_NOCHE, RESCATE, pista, ocioso, firma, vivo, TOPE_DIA, PROB, VUELVE, FRASES, cuentaHoy, moneda, cositaEn, seVe, revienta, cruces, porFila, frase, salta };
})());
if (typeof module !== 'undefined') module.exports = PP_TABLERO_VIDA_R;

;
// Fans of Pop · QUÉ DICE EL COMPAÑERO QUE SE ASOMA (dominio puro; tarea 764, Pepins 13-12-2026: «más frases divertidas, pistas,
// consejos y estadísticas»). Mezcla cuatro montones por turnos: la pista de este mundo (dónde hay un compañero que te falta), una frase
// graciosa, un consejo del juego (los mismos de Lola, ya traducidos) y una cifra tuya (estrellas, compañeros, días seguidos). Devuelve
// { t, v }: la frase en español y sus números, para tr(t, v). Sin SAVE, reloj, azar, DOM ni dibujo: el adaptador
// (js/comun/dibujo/tablero-vida.js) le pasa las pistas y las cifras.
'use strict';
const PP_COMP_DICE = (() => {
  const GRACIOSAS = Object.freeze([
    '¡Hoy estás que lo petas!', 'Me encanta el sonido del pop.', '¿Has visto mi otro calcetín?', 'Shh... estoy de incógnito.',
    'Tengo hambre de burbujas.', 'Respira hondo... ¡y pop!', 'Te estaba esperando.', '¡Eres mi persona favorita!',
    'Si fallas, no pasa nada. ¡Yo también!', 'Anoche soñé con burbujas gigantes.', '¿Una siesta? Luego, luego.', '¡Choca esos cinco!',
    '¡Ese combo mola!', '¡Vamos, que tú puedes!', '¡Pop, pop, pop!',
  ]);
  const CONSEJOS = Object.freeze([
    'Abajo tienes ayudas. ¡No gastan toques!', 'Hay más compañeros escondidos en burbujas arcoíris.', 'Gana sin fallar y empiezas con más toques.',
    'La hucha se llena al pasar niveles. ¡Rómpela!', 'Pasa niveles nuevos y sube escalones con premio.', '¡Ven cada día! El regalo del día 7 es el mejor.',
    'Antes de tocar, mira bien todo el tablero.',
  ]);
  // las cifras que se dicen y desde cuánto merece la pena decirlas (con 1 día seguido no hay nada que celebrar)
  const CIFRAS = Object.freeze([
    { k: 'estrellas', t: '¡Ya tienes {n} estrellas!', desde: 1 },
    { k: 'companeros', t: '¡Ya tienes {n} compañeros!', desde: 2 },
    { k: 'dias', t: '¡Llevas {n} días seguidos jugando!', desde: 2 },
  ]);
  const ORDEN = Object.freeze(['pista', 'graciosa', 'consejo', 'cifra']);
  const entero = n => (Number.isInteger(n) && n >= 0 ? n : 0);
  // las frases de cifras que tocan con tus números; las de 0 o casi nada no salen
  function cifras(c) {
    const x = c && typeof c === 'object' ? c : {};
    return CIFRAS.filter(f => entero(x[f.k]) >= f.desde).map(f => Object.freeze({ t: f.t, v: Object.freeze({ n: entero(x[f.k]) }) }));
  }
  const sinV = t => Object.freeze({ t, v: null });
  // la frase número `k` (0, 1, 2...): va por turnos por los montones que tienen algo y, dentro de cada uno, avanza una cada vuelta
  function elige(k, { pistas = [], cifras: c = null } = {}) {
    const montones = {
      pista: (Array.isArray(pistas) ? pistas : []).filter(p => typeof p === 'string' && p).map(sinV),
      graciosa: GRACIOSAS.map(sinV), consejo: CONSEJOS.map(sinV), cifra: cifras(c),
    };
    const llenos = ORDEN.filter(m => montones[m].length > 0);
    const n = entero(k), lista = montones[llenos[n % llenos.length]];
    return lista[Math.floor(n / llenos.length) % lista.length];
  }
  return { GRACIOSAS, CONSEJOS, CIFRAS, ORDEN, cifras, elige };
})();

;
// Fans of Pop · LA VOZ DEL COMPAÑERO QUE SE ASOMA (tarea 764, Pepins 13-12-2026: «ruiditos como Animal Crossing»): mientras se escribe su
// bocadillo, un «bli» cortito por letra, con el tono propio de cada compañero (sale de su id) y un poco más agudo en las vocales; un «puip»
// que sube al salir y un «ñe-ñe» que baja al fastidiarse. Todo por código con el motor de sonido de core (tone) y los silbatos de Pop
// (js/comun/dibujo/sonidos.js). Lo usa js/comun/dibujo/companero-asoma.js con play('ppVoz', ...), play('ppAsomaSale') y play('ppAsomaNe').
'use strict';
// el tono base de un compañero (Hz, de 330 a 700): siempre el mismo para el mismo id
function ppVozTono(id) {
  let h = 0;
  for (const ch of String(id || '')) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return 330 + (h % 371);
}
Object.assign(SFX, {
  // una letra: dos tonos muy cortos (como una sílaba), más agudo en las vocales; los espacios y signos no suenan
  ppVoz: (base = 440, letra = 'a') => {
    if (!/[a-záéíóúñü]/i.test(letra)) return;
    const f = base * (/[aeiouáéíóú]/i.test(letra) ? 1.18 : 1) * (0.94 + ((letra.charCodeAt(0) * 7) % 13) / 100);
    tone(f, f * 1.08, 0.045, 'triangle', 0.07);
    tone(f * 2, f * 2.1, 0.03, 'sine', 0.025, 0.01);
  },
  ppAsomaSale: () => { ppSilbato(523, 1046, 0.14, 0, 0.09); ppCampana(1568, 0.12, 0.06, 0.25); },
  ppAsomaNe: () => { ppSilbato(660, 520, 0.1, 0, 0.09, 10); ppSilbato(600, 440, 0.16, 0.13, 0.09, 12); },
});
Object.assign(THROTTLE, { ppVoz: 30 });

;
// Fans of Pop · EL COMPAÑERO QUE SE ASOMA por el borde izquierdo del tablero (adaptador; tarea 764, idea de Pepins del 11-12-2026): se
// apoya en el borde, saluda y dice una pista corta en su bocadillo (dónde hay más compañeros o qué hacer), sin manita. Si lo tocas, pone
// cara de fastidio, mona, y se aparta para no taparte el tablero. La animación sale de dos vídeos de Yoshi por compañero, hechos hoja:
// img-liso/an-<id>-saluda.webp y an-<id>-fastidio.webp (FOTOS fotogramas en fila; herramientas/comfyui/pop/fotogramas_asoma.py). Sin sus
// hojas no sale y el compañero pequeño de siempre (js/comun/dibujo/tablero-vida.js) hace lo de antes. Lo llaman tablero-vida.js
// (empieza, habla, toca) y pintar.js (pinta, encima del marcador).
'use strict';
const PP_ASOMA = (() => {
  const FOTOS = 12, FPS = 10, ALTO = 210, ENTRA = 0.45, SALE = 0.3, QUEDA = 6, ASOMA = 0.65, LETRAS = 28, VIDA = 1.5, MAXLINEA = 280, ANCHO = 540;   // ASOMA: qué parte de su ancho se ve · LETRAS por segundo del bocadillo · MAXLINEA: ancho de una línea del bocadillo · ANCHO del lienzo · VIDA de una cosita
  const COSITAS = ['f-arcoiris', 'f-corazon', 'f-estrellita'];   // las que suelta al salir (dibujos de Yoshi de los fondos); al fastidiarse, f-gota
  const est = { id: null, fase: 'fuera', t0: 0, txt: '', dichas: 0, cositas: [], puf: -Infinity };
  const hoja = anim => est.id && PP_IMG['an-' + est.id + '-' + anim];
  const listo = () => !!(hoja('saluda') && hoja('fastidio'));
  // al empezar un tablero con compañero: pide sus dos hojas (si no han llegado) y lo deja fuera
  function empieza(id) {
    Object.assign(est, { id, fase: 'fuera', t0: 0, txt: '', dichas: 0, cositas: [], puf: -Infinity });
    if (!id) return;
    for (const k of ['f-arcoiris', 'f-corazon', 'f-estrellita', 'f-gota', 'as-bocadillo', 'as-puf']) if (!PP_IMG[k]) ppCargaUna(k, ppDibujoRuta(k), () => new Image());
    for (const a of ['saluda', 'fastidio']) if (!PP_IMG['an-' + id + '-' + a]) ppCargaUna('an-' + id + '-' + a, ppDibujoRuta('an-' + id + '-' + a, '.webp'), () => new Image());
  }
  // sale a decir `txt` (ya traducido); si ya está fuera saludando, cambia la frase
  function habla(txt, t) {
    if (!listo()) return false;
    est.txt = txt; est.dichas = 0;
    if (est.fase === 'fuera' || est.fase === 'sale') { est.fase = 'entra'; est.t0 = t; play('ppAsomaSale'); } else if (est.fase === 'saluda') est.t0 = t;   // si ya estaba asomado, la frase nueva empieza de cero
    return true;
  }
  // la fase según el reloj: entra -> saluda (QUEDA s) -> sale -> fuera; fastidio -> sale al acabar su animación
  function avanza(t) {
    const pasa = t - est.t0;
    if (est.fase === 'entra' && pasa >= ENTRA) { est.fase = 'saluda'; est.t0 = t; suelta(COSITAS, 6, t); }
    else if (est.fase === 'saluda' && pasa >= QUEDA) { est.fase = 'sale'; est.t0 = t; }
    else if (est.fase === 'fastidio' && pasa >= FOTOS / FPS) { est.fase = 'sale'; est.t0 = t; est.puf = t; }
    else if (est.fase === 'sale' && pasa >= SALE) est.fase = 'fuera';
  }
  // n cositas de `lista` que salen de su cabeza, suben flotando y se apagan (en caja() del momento t)
  function suelta(lista, n, t) {
    for (let k = 0; k < n; k++) est.cositas.push({ k: lista[k % lista.length], t0: t + k * 0.06, a: -0.5 + k / n * 1.4, v: 70 + (k % 3) * 25, gira: (k % 2 ? 1 : -1) * 0.8 });
  }
  function pintaCositas(c, a, t) {
    est.cositas = est.cositas.filter(o => t - o.t0 < VIDA);
    for (const o of est.cositas) {
      const pasa = t - o.t0, im = PP_IMG[o.k]; if (pasa < 0 || !im) continue;
      const x = a.x + a.w * 0.75 + Math.cos(o.a) * o.v * pasa, y = a.y + a.h * 0.25 - Math.sin(o.a + 0.6) * o.v * pasa - 30 * pasa;
      const lado = 48 * (0.6 + Math.min(1, pasa * 4) * 0.4), s = lado / Math.max(im.width, im.height);
      c.save(); c.globalAlpha = Math.max(0, 1 - pasa / VIDA); c.translate(x, y); c.rotate(Math.sin(pasa * 6) * 0.15 + o.gira * pasa * 0.3);
      c.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); c.restore();
    }
  }
  // la nubecita de «puf» (Yoshi, 13-12) donde estaba su cabeza cuando se va fastidiado: crece y se deshace
  function pintaPuf(c, T, t) {
    const im = PP_IMG['as-puf'], k = (t - est.puf) / 0.6;
    if (!im || !(k >= 0 && k < 1)) return;
    const lado = 120 * (0.7 + 0.5 * k), s = lado / im.width;
    c.save(); c.globalAlpha = 1 - k * k;
    c.drawImage(im, 8 - lado * 0.2, PP_V.H - ALTO * 0.75 - im.height * s / 2, lado, im.height * s); c.restore();
  }
  // la caja { x, y, w, h } del dibujo en el lienzo: la esquina de abajo a la izquierda, asomando ASOMA de su ancho
  function caja(T, t) {
    const im = hoja(est.fase === 'fastidio' ? 'fastidio' : 'saluda');
    const w = im.width / FOTOS * ALTO / im.height, pasa = t - est.t0;
    const suave = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
    const dentro = est.fase === 'entra' ? suave(pasa / ENTRA) : est.fase === 'sale' ? 1 - suave(pasa / SALE) : 1;
    return { x: -w + w * ASOMA * dentro, y: PP_V.H - ALTO + 16, w, h: ALTO };   // en la esquina de abajo a la izquierda (Pepins, 13-12): ahí no hay burbujas que tapar
  }
  function pinta(c, T, t) {
    if (!est.id || !listo()) return;
    avanza(t);
    pintaPuf(c, T, t);
    if (est.fase === 'fuera') { est.cositas = []; return; }
    const anim = est.fase === 'fastidio' ? 'fastidio' : 'saluda', im = hoja(anim), a = caja(T, t);
    const k = Math.min(FOTOS - 1, Math.floor(Math.max(0, t - est.t0 - (anim === 'fastidio' ? 0 : ENTRA * 0)) * FPS));   // se ve una vez y se queda en el último fotograma
    const fw = im.width / FOTOS, tiembla = anim === 'fastidio' ? Math.sin(t * 60) * 3 : 0;
    c.drawImage(im, k * fw, 0, fw, im.height, a.x + tiembla, a.y, a.w, a.h);
    pintaCositas(c, a, t);
    if (est.fase === 'saluda' && est.txt) bocadillo(c, a, t);
  }
  // corta `txt` en líneas que no pasen de `max` píxeles (con la letra ya puesta en c); una palabra sola demasiado larga va entera
  function parte(c, txt, max) {
    const lineas = [];
    for (const p of txt.split(' ')) {
      const ult = lineas[lineas.length - 1];
      if (ult !== undefined && c.measureText(ult + ' ' + p).width <= max) lineas[lineas.length - 1] = ult + ' ' + p; else lineas.push(p);
    }
    return lineas;
  }
  // el bocadillo blanco de borde rosa (como el de Lola) a la derecha de su cara, con la colita hacia él
  function bocadillo(c, a, t) {
    const n = Math.min(est.txt.length, Math.floor((t - est.t0) * LETRAS));
    for (; est.dichas < n; est.dichas++) play('ppVoz', ppVozTono(est.id), est.txt[est.dichas]);   // el «bli bli» de cada letra nueva
    c.save();
    c.font = `700 ${Math.round(22 * PP_LETRA)}px ${PP_FUENTE}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const lineas = parte(c, est.txt, MAXLINEA), tw = Math.max(...lineas.map(l => c.measureText(l).width)), alto = 26 * PP_LETRA, nube = PP_IMG['as-bocadillo'];
    // escribe las `n` primeras letras repartidas por las líneas, centradas en (cx, cy)
    const escribe = (cx, cy, izq) => {
      let quedan = n;
      lineas.forEach((l, i) => { const y = cy + (i - (lineas.length - 1) / 2) * alto; c.fillText(l.slice(0, Math.max(0, quedan)), izq ?? cx - c.measureText(l).width / 2, y); quedan -= l.length + 1; });
    };
    const extra = (lineas.length - 1) * alto;
    if (nube) {   // la nube blandita de Yoshi (elegida por Pepins el 13-12), estirada al tamaño de la frase; su colita, abajo a la izquierda, mira al compañero
      const x = a.x + a.w - 6, w = Math.min(470, tw + 76, ANCHO - 4 - x), h = 84 + extra * 1.3, y = a.y + a.h * 0.55 - h * 0.62;
      c.drawImage(nube, x, y, w, h);
      c.fillStyle = '#5a2a4a'; escribe(x + w / 2, y + h * 0.45);
    } else {
      const w = Math.min(400, tw + 32), h = 46 + extra, x = a.x + a.w + 10, y = a.y + a.h * 0.62 - h / 2;
      c.fillStyle = '#fff'; c.strokeStyle = '#ff7ac0'; c.lineWidth = 4; c.lineJoin = 'round';
      c.beginPath(); c.roundRect(x, y, w, h, 16); c.moveTo(x, y + h * 0.5 - 8); c.lineTo(x - 12, y + h * 0.5); c.lineTo(x, y + h * 0.5 + 8); c.fill(); c.stroke();
      c.fillStyle = '#5a2a4a'; escribe(0, y + h / 2 + 1, x + 16);
    }
    c.restore();
  }
  // un toque en (x, y): si le da a él mientras está fuera, se fastidia y se aparta. true si era para él
  function toca(T, x, y, t) {
    if (!listo() || est.fase === 'fuera' || est.fase === 'fastidio' || est.fase === 'sale') return false;
    const a = caja(T, t);
    if (x < 0 || x > a.x + a.w || y < a.y || y > a.y + a.h) return false;
    est.fase = 'fastidio'; est.t0 = t; play('ppAsomaNe');
    suelta(['f-gota'], 2, t);   // dos gotitas de sudor
    return true;
  }
  const fuera = () => est.fase === 'fuera';
  return Object.freeze({ empieza, habla, pinta, toca, listo, fuera });
})();

;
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
    const id = (PP_RESCATES[T.d.mundo] || [])[0];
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
  function compSitio(T) { const b = ppGeomBase(T.n); return { x: b.x + LADO * 0.55, y: b.y - LADO * 0.42 }; }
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
    const w = Math.min(380, c.measureText(b.txt).width + 36), h = 48, x = s.x + LADO * 0.5 + 12, y = s.y - h / 2;
    c.fillStyle = '#fff'; c.strokeStyle = '#ff7ac0'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(x, y, w, h, 16); c.moveTo(x, y + h * 0.5 - 8); c.lineTo(x - 12, y + h * 0.5); c.lineTo(x, y + h * 0.5 + 8); c.fill(); c.stroke();
    c.fillStyle = '#5a2a4a'; c.fillText(b.txt, x + 18, y + h / 2 + 1);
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
    c.restore();
    pintaBocadillo(c, T, s, t);
  }
  // el grande que se asoma (desde ppPintaSala, después del marcador: así queda encima de las ayudas)
  function asoma(c, T, t) { if (activo(T)) PP_ASOMA.pinta(c, T, t); }
  return Object.freeze({ empieza, toca, tunel, boca, seVe, pinta, asoma, cositaPaga, cositaEn });
})();

;
// Fans of Pop · EL ENCUADRE DEL FONDO, las reglas (tarea 761, Pepins 13-12-2026): en algunos mundos los botones de abajo del camino tapan
// lo importante del dibujo de Yoshi. Sin tocar el dibujo, se sube al pintarlo esa fracción del alto, y la franja de abajo se rellena con
// el propio fondo reflejado (queda bajo los botones), como hizo la región 4 en sus PNG (herramientas/comfyui/pop/preparar_region4.py, SUBE).
// Dominio puro: sin DOM ni lienzo. trozos() dice qué rectángulos de la imagen se pintan y dónde; lo pinta js/comun/camino/fondo-encuadre.js.
'use strict';
const PP_FONDO_ENCUADRE_REGLAS = Object.freeze((() => {
  // elegidos por Pepins con capturas del camino (13-12): la colmena se queda como está; el mirador sube poco para no cortar el globo
  const SUBE = Object.freeze({ 'fondo-mirador': 0.10, 'fondo-cueva': 0.14, 'fondo-volcan': 0.12, 'fondo-aurora': 0.15, 'fondo-tesoro': 0.10 });
  const de = k => SUBE[k] || 0;
  const rect = (sx, sy, sw, sh, dy, espejo) => Object.freeze({ sx, sy, sw, sh, dx: 0, dy, dw: sw, dh: sh, espejo });
  // lo que se pinta, en orden, en un lienzo de w×h con la imagen original de w×h: el dibujo subido y, debajo, su franja de abajo reflejada
  function trozos(sube, w, h) {
    const c = Math.round(h * Math.min(Math.max(sube, 0), 0.5));
    if (!c) return Object.freeze([rect(0, 0, w, h, 0, false)]);
    return Object.freeze([rect(0, c, w, h - c, 0, false), rect(0, h - c, w, c, h - c, true)]);
  }
  return { de, trozos, SUBE };
})());

;
// Fans of Pop · EL ENCUADRE DEL FONDO en el lienzo (tarea 761): prepara una sola vez, en un lienzo aparte, el dibujo de fondo subido según
// js/comun/camino/fondo-encuadre-reglas.js, y lo devuelve en lugar de la imagen. Lo usa ppPintaFondo (js/comun/dibujo/fondo.js).
'use strict';
const PP_FONDO_ENCUADRE = (() => {
  const R = PP_FONDO_ENCUADRE_REGLAS;
  const hechos = new Map();   // imagen original -> su lienzo ya encuadrado
  function pinta(c, im, t) {
    if (!t.espejo) { c.drawImage(im, t.sx, t.sy, t.sw, t.sh, t.dx, t.dy, t.dw, t.dh); return; }
    c.save(); c.translate(0, t.dy + t.dh); c.scale(1, -1); c.drawImage(im, t.sx, t.sy, t.sw, t.sh, t.dx, 0, t.dw, t.dh); c.restore();
  }
  function prepara(k, im, sube) {
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    const lz = document.createElement('canvas'); lz.width = w; lz.height = h;
    const c = lz.getContext('2d'); c.imageSmoothingEnabled = !PP_YOSHI.esPixel(k);   // un mundo píxel, sin suavizado
    for (const t of R.trozos(sube, w, h)) pinta(c, im, t);
    return lz;
  }
  // el dibujo del fondo `k` listo para pintar: el subido si el mundo lo pide, si no la misma imagen (también si aún no ha cargado)
  function de(k, im) {
    const sube = R.de(k);
    if (!sube || !im || !(im.naturalWidth || im.width)) return im;
    if (!hechos.has(im)) hechos.set(im, prepara(k, im, sube));
    return hechos.get(im);
  }
  return Object.freeze({ de });
})();

;
// Fans of Pop · EL FONDO de los mundos (antes en pintar.js): el dibujo de Yoshi a pantalla entera, de noche o en rojo según la dificultad,
// y lo que flota por delante (figuras y burbujitas). Desde la tarea 655 (ADR 320) lo que flota se mueve como en agua al inclinar el móvil
// (INCLINACION de core y las reglas de js/comun/dibujo/agua-reglas.js); el dibujo de fondo no se mueve nunca (Pepins: «me marea»).
// Con «Ahorro de batería» no hay figuras ni burbujitas, y entonces tampoco se lee el sensor.
'use strict';
// el agua de las cositas que flotan: un solo estado para todas las pantallas que pintan un fondo (camino, nivel, portada, duelos…),
// que avanza cada vez que se pinta un fondo con la inclinación de ahora (cero si core no la trae o está apagada)
const PP_FONDO_AGUA = (() => {
  const R = PP_AGUA_REGLAS;
  const e = { figuras: R.quietas(12), burbujitas: R.quietas(10), t: null };
  function avanza(t) {
    const inc = typeof INCLINACION !== 'undefined' ? INCLINACION.valor() : { x: 0, y: 0 };
    const dt = e.t === null ? 0 : t - e.t; e.t = t;
    e.figuras = R.avanza(e.figuras, R.pesoFigura, inc, dt);
    e.burbujitas = R.avanza(e.burbujitas, () => R.PESO_BURBUJITA, inc, dt);
    return { figuras: e.figuras, burbujitas: e.burbujitas };
  }
  const reinicia = () => { e.figuras = R.quietas(12); e.burbujitas = R.quietas(10); e.t = null; };
  return Object.freeze({ avanza, reinicia, ultimoT: () => e.t, figuras: () => e.figuras });
})();
// el fondo de un nivel: el de su ficha (`d.fondo`, el Mundo de Nieve: js/comun/evento/evento-niveles.js) si su dibujo ya llegó y, si no, el de su mundo
const ppFondoDeNivel = d => (d.fondo && ppTieneImg(d.fondo) ? d.fondo : PP_MUNDOS[d.mundo].fondo);
// `noche`: el modo difícil (el mismo fondo, oscurecido: ppNoche en mapa.js)
// `flota` ({ lista, n }): otras cositas y cuántas (la portada al azar, js/comun/pantallas/portada-azar.js); sin él, las del mundo
function ppPintaFondo(c, k, t, noche = false, flota = null) {
  PP_YOSHI.pide(k);   // y, si es de la región 2, sus dibujos
  if (noche) PP_YOSHI.pideNoche(k, noche);   // el de noche o de pesadilla de Yoshi, solo si se juega en esa dificultad (tarea 851)
  // el fondo de noche (difícil) o de Pesadilla pintado por Yoshi, si ya llegó (js/comun/dibujo/yoshi-nuevo.js: nocheDe): el mismo dibujo con cosas añadidas
  const nocheImg = noche ? PP_IMG[k + (noche === 2 ? '-pesadilla' : '-dificil')] : null;
  const im = PP_FONDO_ENCUADRE.de(k, nocheImg || PP_IMG[k]);   // algunos mundos, recolocados para que el camino no tape el dibujo (tarea 761)
  if (im) { c.imageSmoothingEnabled = PP_LISO && !PP_YOSHI.esPixel(k); c.drawImage(im, 0, 0, 540, PP_V.H); }   // un mundo píxel, sin suavizado
  else {
    const gr = c.createLinearGradient(0, 0, 0, PP_V.H); gr.addColorStop(0, k === 'fondo-jefe' ? '#ffe3a8' : '#ffd1ec'); gr.addColorStop(1, k === 'fondo-jefe' ? '#ffb8d0' : '#c8f0ff');
    c.fillStyle = gr; c.fillRect(0, 0, 540, PP_V.H);
  }
  if (!nocheImg) { if (noche === 2) ppRojo(c, t); else if (noche) ppNoche(c, t); }   // sin dibujo de Yoshi: difícil, de noche por código · pesadilla, en rojo
  if (!PP_AHORRO.flotantes()) return;   // «Ahorro de batería»: el fondo, solo con su dibujo (js/comun/partida/ahorro-juego.js)
  ppPintaFlotantes(c, k, t, PP_FONDO_AGUA.avanza(t), flota);
}
// dónde está la figura `k2` a la hora `t` y su tamaño (`o`: lo que la mueve el agua); también lo usa el toque de js/comun/dibujo/tablero-vida.js
function ppFlotantePos(k2, t, o) {
  const vel = 14 + (k2 * 7) % 17, alto = PP_V.H + 160, y = alto - 80 - ((t * vel + k2 * 211) % alto) + o.dy;
  const x = ((k2 * 131) % 500) + 20 + Math.sin(t * 0.6 + k2 * 1.7) * 26 + o.dx;
  return { x, y, tam: 64 + (k2 % 3) * 22 };
}
// lo que flota por el fondo: unicornios, arcoíris, capibaras, animalitos y chuches (Yoshi) subiendo despacio y balanceándose,
// y burbujitas entre medias. Cada uno con su velocidad, tamaño y vaivén, que salen de t; el agua (`a`) les suma lo que las mueve el móvil.
function ppPintaFlotantes(c, k, t, a, flota = null) {
  const suyas = (flota ? flota.lista : PP_FLOTA_MUNDO[k] || PP_YOSHI.flotasDe(k)).filter(k2 => PP_IMG[k2]);   // las del mundo (js/comun/dibujo/sprites.js); si aún no hay, la mezcla
  const hay = suyas.length >= 3 ? suyas : PP_FLOTANTES.filter(k2 => PP_IMG[k2]);
  for (let k2 = 0, n = flota ? flota.n : 12; k2 < n; k2++) {
    const o = a.figuras[k2 % a.figuras.length], { x, y, tam } = ppFlotantePos(k2, t, o);   // pasadas las 12 del agua, comparten su vaivén
    if (!PP_TABLERO_VIDA.seVe(k2, t) || !PP_CAMINO_VIDA.seVe(k2, t)) continue;   // la que acabas de reventar tarda un poco en volver (tareas 724 y 718)
    if (hay.length) {
      const k3 = hay[k2 % hay.length], sp = PP_YOSHI.flotante(k3, PP_IMG);
      if (flota) c.imageSmoothingEnabled = PP_LISO && !PP_YOSHI.esPixel(k3);   // en la portada se mezclan las píxel con las lisas
      c.save(); c.globalAlpha = 0.85; c.translate(x, y); c.rotate(Math.sin(t * 0.9 + k2) * 0.18 + o.vx * 0.0015);   // se ladea un poco al deslizarse
      ppDibujaEn(c, sp, 0, 0, tam, true); c.restore();
    } else { c.save(); c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y, 8 + (k2 % 4) * 5, 0, Math.PI * 2); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.restore(); }
  }
  c.save(); c.globalAlpha = 0.55;
  for (let k2 = 0; k2 < 10; k2++) {
    const o = a.burbujitas[k2], y = (PP_V.H + 40 - ((t * (24 + k2 * 5) + k2 * 173) % (PP_V.H + 80))) + o.dy, x = ((k2 * 97 + Math.sin(t + k2) * 20) % 540) + o.dx;
    c.beginPath(); c.arc(x, y, 5 + (k2 % 4) * 3, 0, Math.PI * 2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  c.restore();
}

;
// Fans of Pop · PINTAR: todo lo que va en el lienzo (540 de ancho, PP_V.H de alto). La bandeja de silicona y sus burbujas
// (dibujos de Yoshi: img/tablero.png y img/b-<color>-arriba|abajo.png, que aquí se aplastan y estiran), los slimes dentro, el marcador de arriba (corazones, toques y equipo),
// y la portada (el mapa está en js/comun/camino/mapa.js). Los dibujos de Yoshi se usan si están (sprites.js); si no, el repuesto pintado.
'use strict';
const PP_V = { H: 960, sc: 1, dpr: 1 };
const PP_FUENTE = "'Fredoka', 'Arial Rounded MT Bold', sans-serif";   // redondita y gordita (kawaii); Google Fonts
const PP_LETRA = 0.74;   // Fredoka es más ancha que la letra pixelada de antes: todos los tamaños se multiplican por esto
/* ---------- geometría del tablero ---------- */
// el lado del tablero en el lienzo (de 540 de ancho): el de siempre, y algo más grande con 7x7 (regiones nuevas) para que cada burbuja se toque cómoda
// en el móvil: con 470, una celda de 67 mide 44 px o más en una pantalla de 360 px de ancho (tarea #152, nodo A6)
const ppLadoTablero = n => (n >= 7 ? 470 : 440);
// los de 7x7 o más suben 24 para no pegarse a los botones de abajo (tarea 571)
function ppGeomBase(n) { const lado = ppLadoTablero(n), x = (540 - lado) / 2, y = Math.round(PP_V.H / 2 - lado / 2 - 40 - (n >= 7 ? 24 : 0)); return { n, x, y, lado, celda: lado / n }; }
// con zoom (tableros de 7x7 o más, js/comun/zoom/zoom-tablero.js) las burbujas se mueven y crecen dentro de la ventana de ppGeomBase
const ppGeom = n => PP_ZOOM.geom(ppGeomBase(n));
function ppCentro(g, i) { const x = i % g.n, y = (i - x) / g.n; return [g.x + (x + 0.5) * g.celda, g.y + (y + 0.5) * g.celda]; }
function ppCeldaEn(g, lx, ly) { if (lx < g.x || ly < g.y || lx >= g.x + g.lado || ly >= g.y + g.lado) return -1; return Math.floor((ly - g.y) / g.celda) * g.n + Math.floor((lx - g.x) / g.celda); }
// los colores de las filas (paleta «Chuche», Pepins 20-11-2026, tarea #260: propia de Fans Of, sin lila): una fila de cada color
const PP_FILAS = [[345, 85, 70], [175, 70, 52], [48, 95, 60], [140, 60, 52], [25, 95, 62], [215, 80, 64]];
const PP_COLORES = ['rosa', 'cielo', 'amarillo', 'menta', 'melocoton', 'azul'];   // el mismo orden que PP_FILAS, para los dibujos de burbuja
const ppSpriteBurbuja = (i, n, arriba) => 'b-' + PP_COLORES[Math.floor(i / n) % PP_COLORES.length] + (arriba === 2 ? '-doble' : arriba ? '-arriba' : '-abajo');
// la doble (mundo 2) usa su dibujo con nata; si aún no está, la normal
const ppSpriteArriba = (i, n, up) => (up >= 2 && ppTieneImg(ppSpriteBurbuja(i, n, 2)) ? ppSpriteBurbuja(i, n, 2) : ppSpriteBurbuja(i, n, true));
// con el estilo del mundo (tarea #110, js/comun/mundos/estilo-mundo.js) la burbuja de su mundo (el macaron en la Pastelería), si ya está cargada;
// la doble y lo que aún no tiene dibujo propio, la de siempre. `up` 0 = hundida.
function ppSpriteConEstilo(estilo, i, n, up) {
  if (estilo && estilo.pop) { const k = PP_POPS_JUEGO.sprite(estilo.pop, up, Math.floor(i / n)); if (ppTieneImg(k)) return k; }   // pop puesto (708), color por filas
  const normal = up ? ppSpriteArriba(i, n, up) : ppSpriteBurbuja(i, n, false);
  if (!estilo || !estilo.burbuja || up >= 2) return normal;
  const k = ppSpriteDeEstilo(estilo, PP_COLORES[Math.floor(i / n) % PP_COLORES.length], up ? 'arriba' : 'abajo');
  return ppTieneImg(k) ? k : normal;
}
function ppColorBurbuja(i, n, luz = 0) { const [h, s, l] = PP_FILAS[Math.floor(i / n) % PP_FILAS.length]; return `hsl(${h} ${s}% ${Math.min(96, l + luz)}%)`; }
/* ---------- texto ---------- */
function ppTexto(c, s, x, y, tam, col = '#fff', alinea = 'center', borde = '#7a3a7a') {
  tam = Math.round(tam * PP_LETRA);
  c.font = `700 ${tam}px ${PP_FUENTE}`; c.textAlign = alinea; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = Math.max(4, tam / 5); c.strokeStyle = borde; c.strokeText(s, x, y);
  c.fillStyle = col; c.fillText(s, x, y);
}
function ppTitulo(c, s, x, y, tam) { c.save(); ppTexto(c, s, x + 4, y + 6, tam, '#c84a9a', 'center', '#c84a9a'); ppTexto(c, s, x, y, tam, '#ffd64a', 'center', '#7a4a8a'); c.restore(); }
/* ---------- una burbuja ---------- */
function ppBurbuja(c, cx, cy, r, i, n, up, slime, pista, trampa, t, estilo = null) {
  const [sx, sy, h] = ppAnim(i, up), arriba = ppSpriteConEstilo(estilo, i, n, up || 1), abajo = ppSpriteConEstilo(estilo, i, n, 0);
  const col = ppColorBurbuja(i, n), oscuro = ppColorBurbuja(i, n, -28), claro = ppColorBurbuja(i, n, 22);
  c.save(); c.translate(cx, cy);
  if (h > 0.05) {
    // la cúpula: sombra, cuerpo con luz arriba a la izquierda, brillo
    const rr = r * (0.85 + 0.15 * h);
    c.save(); c.scale(sx, sy);
    if (ppTieneImg(arriba)) {
      ppDibujaEn(c, arriba, 0, -4 * h, rr * 2.3, true);
      if (up >= 2 && !ppTieneImg(ppSpriteBurbuja(i, n, 2))) { c.beginPath(); c.arc(0, -4 * h, rr * 1.02, 0, Math.PI * 2); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); }   // repuesto de la doble: un aro blanco
      if (slime) ppSlimeRepuestoOImagen(c, slime, 0, -4 * h + rr * 0.05, rr * 0.6, t, 1);
      c.restore();
    } else {
    c.beginPath(); c.ellipse(4 * h, 6 * h, rr, rr * 0.95, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill();
    const gr = c.createRadialGradient(-rr * 0.35, -rr * 0.4, rr * 0.1, 0, 0, rr); gr.addColorStop(0, claro); gr.addColorStop(0.75, col); gr.addColorStop(1, oscuro);
    c.beginPath(); c.arc(0, -4 * h, rr, 0, Math.PI * 2); c.fillStyle = gr; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
    if (slime) ppSlimeRepuestoOImagen(c, slime, 0, -4 * h + rr * 0.12, rr * 0.62, t, 1);
    c.beginPath(); c.ellipse(-rr * 0.38, -4 * h - rr * 0.45, rr * 0.22, rr * 0.13, -0.6, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
    c.restore();
    }
  } else if (ppTieneImg(abajo)) {
    c.save(); c.scale(sx, 1);
    ppDibujaEn(c, abajo, 0, 0, r * 2.05, true);
    if (slime) ppSlimeRepuestoOImagen(c, slime, 0, r * 0.2, r * 0.5, t, 0.6, 0.55);
    c.restore();
  } else {
    // el cráter: hundida, con la luz al revés
    const rr = r * 0.88;
    c.save(); c.scale(sx, 1);
    const gr = c.createRadialGradient(rr * 0.3, rr * 0.35, rr * 0.1, 0, 0, rr); gr.addColorStop(0, col); gr.addColorStop(0.8, oscuro); gr.addColorStop(1, 'rgba(0,0,0,0.5)');
    c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fillStyle = gr; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
    c.beginPath(); c.ellipse(rr * 0.3, rr * 0.4, rr * 0.25, rr * 0.12, 0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    if (slime) ppSlimeRepuestoOImagen(c, slime, 0, rr * 0.25, rr * 0.5, t, 0.55, 0.55);
    c.restore();
  }
  if (trampa && h > 0.05) { ppTexto(c, '!', 0, -6, 34, '#ff4a4a'); }
  if (pista) { const p = 0.5 + 0.5 * Math.sin(t * 7); c.beginPath(); c.arc(0, -2, r * (0.95 + 0.1 * p), 0, Math.PI * 2); c.lineWidth = 5; c.strokeStyle = `rgba(255,214,74,${0.5 + 0.5 * p})`; c.stroke(); }
  c.restore();
}
// el slime de Yoshi si está; si no, la gelatina pintada. `aplastado` < 1 lo achata (cuando su burbuja está reventada)
function ppSlimeRepuestoOImagen(c, id, cx, cy, r, t, alpha = 1, aplastado = 1) {
  c.save(); c.globalAlpha = alpha; c.translate(cx, cy); c.scale(1 + (1 - aplastado) * 0.6, aplastado);
  if (!ppDibujaEn(c, 'sl-' + id, 0, 0, r * 2.1)) ppSlimeRepuesto(c, id, 0, 0, r, t, 1);
  c.restore();
}
function ppSlimeRepuesto(c, id, cx, cy, r, t, alpha) {
  const d = ppSlimeDe(id), w = 1 + Math.sin(t * 4 + r) * 0.05;
  c.save(); c.globalAlpha = alpha; c.translate(cx, cy); c.scale(w, 2 - w);
  c.beginPath(); c.moveTo(-r, r * 0.55); c.quadraticCurveTo(-r * 1.05, -r * 0.6, 0, -r * 0.8); c.quadraticCurveTo(r * 1.05, -r * 0.6, r, r * 0.55); c.quadraticCurveTo(0, r * 0.95, -r, r * 0.55);
  c.fillStyle = d.color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
  c.beginPath(); c.ellipse(-r * 0.35, -r * 0.35, r * 0.2, r * 0.1, -0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
  // ojos
  for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.32, 0, r * 0.14, 0, Math.PI * 2); c.fillStyle = '#1a1030'; c.fill(); c.beginPath(); c.arc(s * r * 0.32 - 2, -2, r * 0.05, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); }
  c.beginPath(); c.arc(0, r * 0.25, r * 0.18, 0.2, Math.PI - 0.2); c.lineWidth = 2.5; c.strokeStyle = '#1a1030'; c.stroke();
  // el detalle de cada personaje
  c.lineWidth = 3; c.strokeStyle = '#1a1030';
  if (d.pinta === 'orejas') for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.4, -r * 1.1, r * 0.16, r * 0.5, s * 0.15, 0, Math.PI * 2); c.fillStyle = d.color; c.fill(); c.stroke(); c.beginPath(); c.ellipse(s * r * 0.4, -r * 1.1, r * 0.07, r * 0.33, s * 0.15, 0, Math.PI * 2); c.fillStyle = '#ffb3c6'; c.fill(); }
  if (d.pinta === 'antena') { c.beginPath(); c.moveTo(0, -r * 0.8); c.lineTo(0, -r * 1.2); c.stroke(); c.beginPath(); c.arc(0, -r * 1.3, r * 0.14, 0, Math.PI * 2); c.fillStyle = '#ff5a5a'; c.fill(); c.stroke(); }
  if (d.pinta === 'pelo') { c.beginPath(); c.moveTo(-r * 0.9, -r * 0.5); c.quadraticCurveTo(-r * 0.3, -r * 1.5, r * 0.7, -r * 1.05); c.quadraticCurveTo(r * 0.2, -r * 0.9, -r * 0.2, -r * 0.75); c.closePath(); c.fillStyle = '#ff7a2a'; c.fill(); c.stroke(); }
  if (d.pinta === 'dientes') { c.fillStyle = '#fff'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * r * 0.18 - r * 0.08, r * 0.28); c.lineTo(k * r * 0.18 + r * 0.08, r * 0.28); c.lineTo(k * r * 0.18, r * 0.5); c.closePath(); c.fill(); c.stroke(); } }
  if (d.pinta === 'corbata') { c.beginPath(); c.moveTo(0, r * 0.15); c.lineTo(r * 0.12, r * 0.3); c.lineTo(0, r * 0.75); c.lineTo(-r * 0.12, r * 0.3); c.closePath(); c.fillStyle = '#ffd64a'; c.fill(); c.stroke(); }
  c.restore();
}
/* ---------- el tablero de silicona ---------- */
function ppPintaTablero(c, T, t) {
  const g = ppGeom(T.n), r = g.celda * (T.n >= 7 ? 0.44 : 0.4), estilo = PP_POPS_JUEGO.estiloCon(ppEstiloDeTablero(T), T.d ? T.d.mundo : -1, T.pop);   // pop puesto (708) o el de la portada (850)
  const ent = PP_FX.entrada, esc = 1 - Math.pow(ent, 2) * 0.6;
  c.save(); PP_ZOOM.recorta(c, T.n); c.translate(270, g.y + g.lado / 2); c.scale(esc, esc); c.translate(-270, -(g.y + g.lado / 2));
  // la base: la bandeja de silicona de Yoshi (estirada al tamaño del tablero) o, si aún no está, una pastel con borde grueso
  const bandeja = ppBandejaParaTablero(estilo, ppBandejaActual().id, ppMarcoVale(estilo));   // 'comprada', 'material' (la galleta de la Pastelería), 'marco' (tarea 854) o null
  const M = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js): apagado, pinta todo y no mide
  if (!M.pinta('bandeja')) { /* quitada en el medidor */ } else if ((T.mask && T.mask.some(v => !v)) || bandeja) (bandeja === 'marco' ? ppBandejaMarco(c, T, g, estilo.marco) : ppBandeja(c, T, g, bandeja === 'material' ? estilo.material : null, !!(estilo && estilo.relieve)));   // con forma, bonita o del mundo (js/comun/dibujo/bandeja.js)
  else if (PP_IMG.tablero) { c.imageSmoothingEnabled = PP_LISO; c.drawImage(PP_IMG.tablero, g.x - 34, g.y - 34, g.lado + 68, g.lado + 68); }
  else {
    c.beginPath(); c.roundRect(g.x - 14, g.y - 10 + 14, g.lado + 28, g.lado + 28, 36); c.fillStyle = '#c58ab8'; c.fill();
    c.beginPath(); c.roundRect(g.x - 14, g.y - 14, g.lado + 28, g.lado + 28, 36); c.fillStyle = T.tipo === 'jefe' ? '#ffe2b0' : '#e8d8ff'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7a4a8a'; c.stroke();
  }
  M.marca('bandeja');
  for (let i = 0; i < T.up.length && M.pinta('burbujas'); i++) {
    const [cx, cy] = ppCentro(g, i);
    if (T.mask && !T.mask[i]) continue;   // los huecos de la forma (corazón, flor…) no llevan burbuja
    const up = ppDmUpVisto(T, i);   // la de nata del duelo del jefe, como la doble (js/comun/nim/duelo-manias-pinta.js)
    ppBurbuja(c, cx, cy, r, i, T.n, up, T.slimes[i] || null, T.pista === i, T.trampas.has(i), t, estilo);
    if (estilo && estilo.pop) PP_POPS_BRILLO.pinta(c, cx, cy, r, i, up, t, estilo.pop);
    if (estilo && estilo.caritas) ppCaritaEnBurbuja(c, cx, cy, r, i, T, t, estilo.caritas, up);   // js/comun/dibujo/caritas.js
    if (ppEspecialVista(T.up[i], T.esp ? T.esp[i] : 0)) ppEspecial(c, cx, cy, r, i, T, t);
  }
  PP_ESPACIO_DIBUJO.agujeros(c, T, g, r, t);   // región 4: los agujeros gemelos en sus casillas sin burbuja (js/comun/dibujo/espacio-dibujo.js)
  M.marca('burbujas');
  if (M.pinta('arcoiris')) ppEscPinta(c, T, g, r, t);   // la burbuja brillante: sin T.esc (sin burbuja brillante) no pinta nada (js/comun/coleccion/escondidos-juego.js)
  M.marca('arcoiris');
  if (T.mano && T.pista !== null) { const [mx, my] = ppCentro(g, T.pista); ppMano(c, mx, my, t); }
  c.restore();
  PP_TUNEL_DIBUJO.marcas(c, T, g, r, t);   // región 3: la marquita de cada fila o columna con túnel, por fuera del recorte del zoom (js/comun/dibujo/tunel-dibujo.js)
}
/* ---------- estrellas ---------- */
function ppEstrella(c, x, y, s, llena) {
  if (PP_IMG['i-estrella']) { c.save(); if (!llena) c.globalAlpha = 0.3; ppDibujaEn(c, 'i-estrella', x, y, s, true); c.restore(); return; }
  c.save(); c.translate(x, y); c.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.22 : s * 0.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fillStyle = llena ? '#ffd64a' : 'rgba(255,255,255,0.6)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7a4a8a'; c.stroke(); c.restore();
}
/* ---------- marcador ---------- */
function ppCorazon(c, x, y, s, lleno) {
  if (PP_IMG['i-vida']) { c.save(); if (!lleno) c.globalAlpha = 0.28; ppDibujaEn(c, 'i-vida', x, y, PP_LISO ? s * 1.3 : s, true); c.restore(); return; }   // el liso trae aire alrededor
  c.save(); c.translate(x, y + s * 0.1); c.beginPath(); c.moveTo(0, s * 0.4); c.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.3, -s * 0.6, 0, -s * 0.25); c.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.7, -s * 0.1, 0, s * 0.4);
  c.fillStyle = lleno ? '#ff4a6a' : '#3a2a44'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke(); c.restore();
}
// monedas y perlas, siempre a la vista mientras juegas (Daniel, 31-10-2026). Empieza en x; devuelve dónde acaba
// monedas y perlas seguidas, sin montarse (cada cifra ocupa lo que mide)
function ppPintaMonedero(c, x, y) {
  c.font = `700 ${Math.round(22 * PP_LETRA)}px ${PP_FUENTE}`;
  const m = String(SAVE.monedas || 0), p = String(SAVE.perlas || 0);
  ppMoneda(c, x + 12, y, 26); ppTexto(c, m, x + 28, y + 1, 22, '#fff', 'left', '#c98a12');
  const x2 = x + 28 + c.measureText(m).width + 18;
  ppPerla(c, x2 + 12, y, 26); ppTexto(c, p, x2 + 28, y + 1, 22, '#fff', 'left', '#c43a84');
}
/* ---------- partículas, saltos y textos flotantes ---------- */
// la onda de un golpe en un mundo píxel: los cuadraditos que da PP_CHISPAS.anillo
function ppPintaAnillo(c, a) {
  c.globalAlpha = a.luz; c.fillStyle = '#ffffff';
  for (const q of a.puntos) c.fillRect(q.x, q.y, a.lado, a.lado);
  c.globalAlpha = 1;
}
function ppPintaEfectos(c, t) {
  const pixel = PP_FX.pixel;   // en un mundo píxel, en cuadraditos (js/comun/dibujo/chispas.js, tarea 618)
  for (let i = 0, paso = PP_AHORRO.pasoParticulas(); i < PP_FX.parts.length; i += paso) {
    const p = PP_FX.parts[i]; c.fillStyle = p.col;
    if (pixel) { const q = PP_CHISPAS.cuadro(p); c.fillRect(q.x, q.y, q.lado, q.lado); continue; }
    c.beginPath(); c.arc(p.x, p.y, p.r * (1 - p.t / p.vida), 0, Math.PI * 2); c.fill();
  }
  for (const s of PP_FX.saltos) { const k = Math.min(1, s.t / 0.8), y = s.y - Math.sin(k * Math.PI) * 160 - k * 40; ppSlimeRepuestoOImagen(c, s.id, s.x, y, 34 + k * 16, t, 1); }
  for (const o of PP_FX.ondas) { const k = o.t / 0.45; if (pixel) { ppPintaAnillo(c, PP_CHISPAS.anillo(o.x, o.y, o.r * k, k)); continue; } c.beginPath(); c.arc(o.x, o.y, o.r * k, 0, Math.PI * 2); c.lineWidth = 10 * (1 - k); c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.stroke(); }
  PP_ATAQUE_FX.pinta(c);   // estela, cositas y golpes de los ataques de los compañeros (flag 'ataques-companeros')
  // el slime volando del equipo al tablero: en arco, girando y estirado en el aire
  for (const v of PP_FX.vuelos) {
    if (v.ataque) { PP_ATAQUE_FX.pintaVuelo(c, v, t); continue; }
    const k = Math.min(1, v.t / v.dur), x = v.x0 + (v.x1 - v.x0) * k, y = v.y0 + (v.y1 - v.y0) * k - Math.sin(k * Math.PI) * 220;
    c.save(); c.translate(x, y); c.rotate(k * Math.PI * 2); ppSlimeRepuestoOImagen(c, v.id, 0, 0, 34 + Math.sin(k * Math.PI) * 14, t, 1); c.restore();
    for (let e = 1; e <= 4; e++) { const kk = Math.max(0, k - e * 0.05), xx = v.x0 + (v.x1 - v.x0) * kk, yy = v.y0 + (v.y1 - v.y0) * kk - Math.sin(kk * Math.PI) * 220; c.beginPath(); c.arc(xx, yy, 8 - e * 1.5, 0, Math.PI * 2); c.fillStyle = `rgba(255,255,255,${0.5 - e * 0.1})`; c.fill(); }
  }
  // el letrero de COMBO: el kawaii junto al toque (js/comun/combos/combo-letrero.js)
  const g = PP_FX.combo && (PP_P && PP_P.T ? ppGeom(PP_P.T.n) : ppGeom(3));
  if (g) ppComboKawaii(c, PP_FX.combo, g);
  for (const x of PP_FX.textos) ppPintaFlota(c, x);
}
// un texto que flota: sube 50 y se apaga; el grande (en los duelos) se parte en líneas para caber (tarea #129)
function ppPintaFlota(c, x) {
  const k = x.t / x.dura;
  c.save(); c.globalAlpha = ppFlotaAlfa(k, x.grande);
  if (!x.grande) ppTexto(c, x.s, x.x, x.y - k * 50, x.tam, x.col);
  else ppPintaBocadillo(c, x);
  c.restore();
}
// el bocadillo de un duelo (tarea 805): blanco, con borde y letra de color, quieto y centrado en (270, y) para que se lea entero
function ppPintaBocadillo(c, x) {
  const B = PP_FLOTA.bocadillo;
  c.font = `700 ${Math.round(x.tam * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppPartirLineas(x.s, PP_FLOTA.anchoDuelo, s => c.measureText(s).width), alto = x.tam * PP_LETRA * 1.2;
  const h = lineas.length * alto + B.margen * 2, y0 = x.y - h / 2, x0 = 270 - B.ancho / 2;
  c.fillStyle = B.fondo; c.strokeStyle = B.borde; c.lineWidth = 6; c.beginPath(); c.roundRect(x0, y0, B.ancho, h, B.radio); c.fill(); c.stroke();
  lineas.forEach((l, j) => ppTexto(c, l, 270, y0 + B.margen + alto * (j + 0.5), x.tam, B.letra, 'center', B.fondo));
}
// como ppTexto, pero si no cabe en `ancho` la letra encoge (tarea #129)
function ppTextoCabe(c, s, x, y, tam, ancho, col, borde) {
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const w = c.measureText(s).width;
  ppTexto(c, s, x, y, w > ancho ? Math.floor((tam * ancho) / w) : tam, col, 'center', borde);
}
/* ---------- la sala entera ---------- */
function ppPintaSala(c, t) {
  const P = PP_P, T = P.T, M = PP_MEDIDOR;
  c.save();
  if (PP_FX.temblor > 0) c.translate(rand(-1, 1) * PP_FX.temblor * 7, rand(-1, 1) * PP_FX.temblor * 7);
  if (M.pinta('fondo')) ppPintaFondo(c, P.tipo === 'jefe' ? 'fondo-jefe' : T.d ? ppFondoDeNivel(T.d) : 'fondo-jardin', t, T.d ? T.d.dif || 0 : 0);
  M.marca('fondo'); c.save(); c.translate(0, ppFxBote()); ppPintaTablero(c, T, t); ppPesPinta(c, T, t); c.restore();   // (ppPesPinta: los compañeros de Pesadilla de la región 2, js/comun/mundos/pesadilla-pinta.js) el botecito de la bandeja al tocar (tarea #110)
  if (T.nim) ppPintaFilaNim(c, T, t);
  PP_TUNEL_DIBUJO.avisos(c, t);   // región 3, con zoom: la flechita del pop que no se ve
  PP_ESPACIO_DIBUJO.ondas(c, T, t);   // región 4: el aro del planeta y el destello de los agujeros (js/comun/dibujo/espacio-dibujo.js)
  PP_TABLERO_VIDA.pinta(c, T, t);   // región 3: el compañero que anima y lo que se toca alrededor del tablero (js/comun/dibujo/tablero-vida.js)
  PP_ZOOM.pintaMini(c);   // de cerca, qué parte del tablero se ve
  if (M.pinta('marcador')) ppPintaMarcador(c, t);
  M.marca('marcador');   // con la fila del duelo del nivel
  PP_TABLERO_VIDA.asoma(c, T, t);   // el compañero grande que se asoma por la izquierda (tarea 764)
  if (M.pinta('efectos')) ppPintaEfectos(c, t);
  M.marca('efectos');
  c.restore();
  if (PP_FX.dano > 0) { c.fillStyle = `rgba(255,40,60,${PP_FX.dano * 0.35})`; c.fillRect(0, 0, 540, PP_V.H); }
}
/* ---------- la portada: un pop-it de muestra que se revienta solo ---------- */
// Daniel (30-10-2026): además de reventarse solo, se puede tocar. Tu dedo hace pop (o vuelve a subir una reventada, como un
// pop-it de verdad) y, mientras juegas con él, el automático descansa un poco. Va al 80 % (Pepins, tarea 868: «se ven muy pequeñitos»).
const PP_PORTADA = { T: null, prox: 0, esc: 0.8, cy: 0 };
const PP_PORTADA_ESC = 0.8, PP_PORTADA_CAMBIA = 14, PP_PORTADA_MEDIO = 260, PP_PORTADA_LOGO = 345;   // medio alto de la bandeja con su marco; el pie del logo
// Regla (dominio): dónde va el pop-it de la portada (su centro `cy` en el lienzo) y a qué escala. Va en `defecto` a la escala `base`
// si así no pisa la pastilla de debajo («Vas por el nivel X», que empieza en `tope`); si la pisaría (pantallas anchas, con el lienzo
// más bajo), encoge y se centra en el hueco entre el logo (`arriba`) y la pastilla (tarea #185). `medio`: su medio alto sin escalar.
function ppCajaPortada(base, defecto, medio, arriba, tope) {
  if (!(tope > arriba) || defecto + base * medio <= tope) return { cy: defecto, esc: base };
  const esc = Math.min(base, (tope - arriba) / (2 * medio));
  return { cy: tope - esc * medio, esc };
}
// el borde de arriba de la pastilla, en unidades del lienzo (0 si no se ve)
function ppTopePastilla() {
  const p = $pp('#pp-record'); if (!p || !p.offsetParent) return 0;
  return (p.getBoundingClientRect().top - PP_CV.getBoundingClientRect().top) / PP_V.sc;
}
// un pop-it de muestra, una demo del juego (Pepins, 14-12-2026, tarea 871): una forma sencilla al azar (cuadrados, cojín, flor), con el
// pop normal, sin repetir la anterior
function ppTableroPortada() {
  const todas = [PP_FORMAS[4][0], PP_FORMAS[5][4], PP_FORMAS[5][2], PP_FORMAS[6][0], PP_FORMAS[6][1]];
  let f; do f = todas[Math.floor(Math.random() * todas.length)]; while (todas.length > 1 && f === PP_PORTADA.forma);
  PP_PORTADA.forma = f;
  const n = f.length, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  f.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') { mask[y * n + x] = 1; need[y * n + x] = 1; } }));
  return ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: false }, { equipo: [] });
}
// del punto tocado (coordenadas del lienzo) a la burbuja del pop-it de la portada; -1 si no hay
function ppPortadaCelda(lx, ly) {
  const T = PP_PORTADA.T; if (!T) return -1;
  const e = PP_PORTADA.esc, bx = (lx - 270) / e + 270, by = (ly - PP_PORTADA.cy) / e + ppGeom(3).y + 220;
  const i = ppCeldaEn(ppGeom(T.n), bx, by);
  return i >= 0 && T.mask[i] ? i : -1;
}
function ppPortadaToque(lx, ly) {
  const T = PP_PORTADA.T, i = ppPortadaCelda(lx, ly); if (i < 0) return;
  const arriba = T.up[i] > 0;
  T.up[i] = arriba ? 0 : 1;
  ppFxToque(T, i, { pops: arriba ? [i] : [], subes: arriba ? [] : [i], grietas: [], hecho: false });
  PP_PORTADA.prox = 3.5;   // el automático espera mientras juegas
}
function ppPintaPortada(c, t, dt) {
  ppPintaFondo(c, 'fondo-jardin', t, false, PP_PORTADA_AZAR.flota());   // cositas al azar (tarea 850)
  // Daniel (31-10-2026): «que el pop-it del menú no sea siempre el mismo»: cada vez sale una forma al azar (concha, cucurucho, flor…)
  // y cambia al vaciarse o cada PP_PORTADA_CAMBIA segundos
  PP_PORTADA.vida = (PP_PORTADA.vida || 0) + dt;
  if (!PP_PORTADA.T || ppResuelto(PP_PORTADA.T) || PP_PORTADA.vida > PP_PORTADA_CAMBIA) { PP_PORTADA.T = ppTableroPortada(); PP_PORTADA.vida = 0; ppFxEntraSala(PP_PORTADA.T); }
  PP_PORTADA.prox -= dt;
  // con una ventana abierta no hace pop solo: parecía que el toque la atravesaba (Pepins, 04-12-2026)
  if (PP_PORTADA.prox <= 0 && $pp('#pp-modal').hidden) { const T = PP_PORTADA.T, i = Math.floor(Math.random() * T.up.length); const r = ppToca(T, i); if (r) ppFxToque(T, i, r); T.hecho = false; T.toques = 0; PP_PORTADA.prox = rand(0.6, 1.2); }
  ppFxAvanza(dt);
  const { cy, esc } = ppCajaPortada(PP_PORTADA_ESC, PP_V.H * 0.46, PP_PORTADA_MEDIO, PP_PORTADA_LOGO, ppTopePastilla() - 8);
  PP_PORTADA.cy = cy; PP_PORTADA.esc = esc;   // también para los toques (ppPortadaCelda)
  c.save(); c.translate(270, cy); c.scale(esc, esc); c.translate(-270, -(ppGeom(3).y + 220)); ppPintaTablero(c, PP_PORTADA.T, t); ppPintaEfectos(c, t); c.restore();
  // «POP» es el logo de Yoshi con letras de pop-it (Daniel eligió la semilla 9, 30-10-2026); si aún no ha cargado, en letra
  const logo = PP_IMG['logo-pop'];
  if (logo) {
    const w = 330, h = w * logo.height / logo.width, bota = Math.sin(t * 2.2) * 4;
    ppTitulo(c, 'FANS OF', 270, 84, 56);
    c.save(); c.imageSmoothingEnabled = PP_LISO; c.translate(270, 208 + bota); c.rotate(Math.sin(t * 1.3) * 0.025);
    c.drawImage(logo, -w / 2, -h / 2, w, h); c.restore();
    ppTexto(c, tr('Haz pop, rescata, repite'), 270, 322, 28, '#fff', 'center', '#e0468f');
  } else {
    ppTitulo(c, 'FANS OF', 270, 110, 60);
    ppTitulo(c, 'POP', 270, 190, 110);
    ppTexto(c, tr('Haz pop, rescata, repite'), 270, 258, 28, '#fff', 'center', '#e0468f');
  }
}

;
// Fans of Pop · EL CORAZÓN QUE SE ROMPE, las reglas puras (tarea 882): al perder un corazón, el de la barra tiembla, sale una grieta y las dos
// mitades se separan y caen girando hasta desaparecer. Dominio sin pantalla, reloj ni azar: dado el progreso `t` (0 a 1) dice en qué punto va.
// El dibujo está en js/comun/dibujo/corazon-roto/dibujo.js.
'use strict';
const PP_CORAZON_ROTO = Object.freeze({
  golpe: 0.15,      // hasta aquí, el corazón entero (el golpe)
  grieta: 0.3,      // desde aquí hay grieta y, hasta aquí, tiembla
  separaMax: 55,    // lo que se separa cada mitad, en % del lado del corazón (a la derecha y a la izquierda)
  caidaMax: 45,     // lo que cae cada mitad, en % del lado del corazón
  giroMax: 0.55,    // radianes que gira cada mitad
  // los huecos que se acaban de perder: de `vidas` (los que quedan) a `vistas` (los que había en el último dibujo sin golpe), o null si no bajó
  // el número. Así el bote de amigos, los infinitos y los castigos de varios corazones salen bien sin que la economía sepa nada del dibujo
  rotos(vistas, vidas) { return Number.isInteger(vistas) && vistas > vidas ? { desde: vidas, hasta: vistas } : null; },
  // ¿se rompe el hueco `i` con este rango (o null)?
  rompe(rango, i) { return !!rango && i >= rango.desde && i < rango.hasta; },
  // t < 0 o > 1 se recorta. Devuelve { entero, grieta, temblor (-1..1), sep, caida, giro, alfa } (sep, caida y giro de 0 a 1 de su máximo)
  fase(t) {
    const p = Math.min(1, Math.max(0, t));
    if (p < this.golpe) return { entero: true, grieta: false, temblor: 0, sep: 0, caida: 0, giro: 0, alfa: 1 };
    if (p < this.grieta) return { entero: true, grieta: true, temblor: Math.sin(p * 160), sep: 0, caida: 0, giro: 0, alfa: 1 };
    const s = (p - this.grieta) / (1 - this.grieta);
    return { entero: false, grieta: true, temblor: 0, sep: s, caida: s * s, giro: s, alfa: Math.max(0, 1 - Math.max(0, s - 0.7) / 0.3) };
  },
});

;
// Fans of Pop · EL CORAZÓN QUE SE ROMPE, el dibujo (tarea 882, Pepins 16-12-2026, opción A): el hueco del corazón perdido se queda vacío y encima el
// corazón tiembla, se agrieta y sus dos mitades se separan y caen girando. Las cifras salen de PP_CORAZON_ROTO (reglas.js).
// Lee de Pop: PP_IMG, PP_LISO, ppCorazon, ppDibujaEn. Lo usan la barra de corazones (js/comun/pantallas/barra-recursos.js) y el marcador del duelo (js/comun/partida/marcador.js).
'use strict';
// la grieta en zigzag, de arriba abajo, en fracciones del lado L del corazón (x, y desde su centro)
const PP_CORAZON_GRIETA = Object.freeze([[0.015, -0.4], [-0.085, -0.22], [0.075, -0.08], [-0.07, 0.08], [0.06, 0.22], [0, 0.38]]);
// una mitad (d = -1 izquierda, 1 derecha) del sprite, ya separada, caída y girada según la fase f
function ppMitadCorazon(c, x, y, L, d, f) {
  const R = PP_CORAZON_ROTO, g = PP_CORAZON_GRIETA;
  c.save(); c.translate(x + d * f.sep * R.separaMax / 100 * L, y + f.caida * R.caidaMax / 100 * L); c.rotate(d * f.giro * R.giroMax);
  c.beginPath(); c.moveTo(g[0][0] * L, -L / 2 - 4);
  g.forEach(p => c.lineTo(p[0] * L, p[1] * L));
  c.lineTo(0, L / 2 + 4); c.lineTo(d * L, L / 2 + 4); c.lineTo(d * L, -L / 2 - 4); c.closePath(); c.clip();
  c.globalAlpha = f.alfa; ppDibujaEn(c, 'i-vida', 0, 0, L, true); c.restore();
}
// los huecos que se rompen ahora en la barra (o null): con el golpe apagado (dano 0) apunta cuántos corazones hay; con el golpe, compara
// (PP_FX.dano lo pone ppFxDano en js/comun/dibujo/efectos.js; PP_FX.vidasVistas es lo último dibujado sin golpe)
function ppCorazonesRotos(vidas, dano) {
  if (dano <= 0) { PP_FX.vidasVistas = vidas; return null; }
  return PP_CORAZON_ROTO.rotos(PP_FX.vidasVistas, vidas);
}
// el corazón de la posición (x, y), de tamaño `s`, a punto `t` (0 a 1) de romperse. Sin el sprite liso, solo el hueco vacío
function ppCorazonRoto(c, x, y, s, t) {
  ppCorazon(c, x, y, s, false);   // el hueco, ya vacío
  if (!PP_IMG['i-vida']) return;
  const f = PP_CORAZON_ROTO.fase(t), L = PP_LISO ? s * 1.3 : s;
  if (f.entero) {
    c.save(); c.translate(f.temblor * L * 0.04, 0); ppDibujaEn(c, 'i-vida', x, y, L, true);
    if (f.grieta) { c.strokeStyle = '#5a1030'; c.lineWidth = Math.max(2, L * 0.025); c.beginPath(); PP_CORAZON_GRIETA.forEach((p, i) => (i ? c.lineTo(x + p[0] * L, y + p[1] * L) : c.moveTo(x + p[0] * L, y + p[1] * L))); c.stroke(); }
    c.restore(); return;
  }
  ppMitadCorazon(c, x, y, L, -1, f); ppMitadCorazon(c, x, y, L, 1, f);
}

;
// Fans of Pop · MARCADOR: la cabecera de la partida (corazones, monedero, toques, estrellas y título) y el panel «Tu equipo» de abajo
// con los huecos de los amigos. Sale de pintar.js (tarea #110) para dejarlo por debajo de 25 KB. Las ayudas van
// justo bajo el tablero y «Tu equipo» debajo de ellas (tarea #269); en los duelos del camino, igual, con ¡LISTO! entre las dos ayudas
// (tarea 343, Pepins 25-11-2026: «el equipo donde siempre, los objetos donde siempre»; css/ayudas.css).
'use strict';

/* ---------- los toques como burbujitas (tarea #110; solo con el estilo del mundo) ---------- */
const PP_BURBUJITAS_FILA = 10, PP_BURBUJITAS_MAX = 20;
// Regla (dominio, sin dibujo): cómo se enseñan los toques. Una burbujita por toque del límite, como mucho 10 por fila y 2 filas
// (repartidas a partes casi iguales: 15 = 8 + 7), las primeras ya gastadas. Con un límite de más de 20, raro, o si te has pasado
// (toques > limite): el número de siempre.
function ppToquesEnBurbujitas(limite, toques) {
  const valido = Number.isInteger(limite) && Number.isInteger(toques) && limite > 0 && toques >= 0;
  if (!valido || limite > PP_BURBUJITAS_MAX || toques > limite) return Object.freeze({ modo: 'numero' });
  const nFilas = Math.ceil(limite / PP_BURBUJITAS_FILA), porFila = Math.ceil(limite / nFilas), filas = [];
  for (let k = 0; k < limite; k += porFila) {
    const fila = [];
    for (let j = k; j < Math.min(limite, k + porFila); j++) fila.push(j < toques ? 'gastada' : 'queda');
    filas.push(Object.freeze(fila));
  }
  return Object.freeze({ modo: 'burbujitas', filas: Object.freeze(filas) });
}

// Las burbujitas, alineadas a la derecha en xDer (el borde de la última), la primera fila en y0. Las gastadas, hundidas: más
// pequeñas, oscuras y sin brillo; las que quedan, levantadas y con brillo. Cada una del color de una fila del tablero (PP_FILAS).
const PP_BURBUJITA = Object.freeze({ r: 8, paso: 19, salto: 20 });
function ppPintaToquesBurbujitas(c, filas, xDer, y0, borde) {
  const { r, paso, salto } = PP_BURBUJITA;
  let k = 0;
  filas.forEach((fila, f) => fila.forEach((estado, j) => {
    const x = xDer - r - (fila.length - 1 - j) * paso, y = y0 + f * salto;
    ppBurbujita(c, x, y, r, PP_FILAS[k++ % PP_FILAS.length], estado === 'queda', borde);
  }));
}
function ppBurbujita(c, x, y, r, [h, s, l], queda, borde) {
  c.save(); c.beginPath();
  if (queda) { c.arc(x, y - 1, r, 0, Math.PI * 2); c.fillStyle = `hsl(${h} ${s}% ${l}%)`; }
  else { c.arc(x, y + 1, r * 0.72, 0, Math.PI * 2); c.fillStyle = `hsl(${h} ${Math.round(s * 0.5)}% ${Math.round(l * 0.5)}%)`; }
  c.fill(); c.lineWidth = 2; c.strokeStyle = borde; c.stroke();
  if (queda) { c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.45, r * 0.32, r * 0.2, -0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); }
  c.restore();
}
// Regla (dominio): el contador dice los toques que QUEDAN, no «usados / límite» (tarea #182, Pepins: «Toques 6/20» no se entendía).
// Nunca menos de 0. Con burbujitas el rótulo lleva la cifra («Quedan 5»); con el número, el rótulo es «Quedan» y la cifra va grande debajo.
const ppToquesQuedan = (limite, toques) => Math.max(0, limite - toques);
// Reglas de POCOS TOQUES (dominio, tarea 443): ¿quedan pocos (entre 1 y `umbral`)? y ¿acabas de llegar a `umbral` gastando uno? (en un
// nivel que ya empieza con `umbral` o menos no se avisa: lo ves desde el principio)
const ppQuedanPocos = (limite, toques, umbral) => { const q = limite - toques; return q > 0 && q <= umbral; };
const ppLlegaAPocos = (limite, toques, umbral) => limite > umbral && limite - toques === umbral;
function ppRotuloToques(limite, toques, burbujitas) {
  return burbujitas ? tr('Quedan {n}', { n: ppToquesQuedan(limite, toques) }) : tr('Quedan');
}
// lo que se dice al sumar un toque, con quién lo da (tarea #182): «+1 toque: Caja de botín»
const ppTextoMasToque = quien => tr('+1 toque: {quien}', { quien: tr(quien) });
// Los toques, en todos los mundos (Pepins eligió el boceto C, 20-11-2026, tarea #182): «Quedan 6» y debajo las burbujitas, que se
// hunden al gastarse; con más de 20 (no caben), «Quedan» y la cifra grande. Sin el panel del mundo, el contorno es el de la tinta de siempre
// `dy`: cuánto bajan (en un nivel normal van en la segunda fila, bajo la barra de corazones, monedas y perlas: tarea #373)
function ppPintaToques(c, T, col, panel, tinta, dy = 0) {
  const reparto = ppToquesEnBurbujitas(T.limite, T.toques), burbujitas = reparto.modo === 'burbujitas';
  c.save(); ppLatidoToques(c, T, 432, 50 + dy);   // con pocos, todo el contador late (tarea 443)
  ppTexto(c, ppRotuloToques(T.limite, T.toques, burbujitas), 432, 34 + dy, burbujitas ? 28 : 22, tinta.rotulo, 'right', tinta.borde);   // a la izquierda del botón de pausa
  // con el último toque (o ninguno) el contorno avisa en el color del número de siempre, como avisaba el número
  const aviso = T.limite - T.toques <= 1;
  if (burbujitas) ppPintaToquesBurbujitas(c, reparto.filas, 432, 60 + dy, aviso ? '#ff8a2a' : panel ? panel.borde : tinta.borde);
  else ppTexto(c, String(ppToquesQuedan(T.limite, T.toques)), 432, 70 + dy, 52, col, 'right', tinta.borde);
  c.restore();
}
// el latido: crece y vuelve, dos veces por segundo, alrededor de su esquina derecha (sin animación si el móvil pide menos movimiento)
function ppLatidoToques(c, T, x, y) {
  if (!ppQuedanPocos(T.limite, T.toques, PP_CFG.pocosToques) || REDUCED) return;
  const s = 1 + 0.09 * Math.abs(Math.sin(performance.now() / 1000 * Math.PI * 2));
  c.translate(x, y); c.scale(s, s); c.translate(-x, -y);
}
// al gastar el toque que te deja en `PP_CFG.pocosToques`: el aviso grande y un sonido (lo llama ppTrasToque, js/comun/partida/toque.js)
function ppAvisoPocosToques(T, r) {
  if (r.libre || r.slime || T.nim || !ppLlegaAPocos(T.limite, T.toques, PP_CFG.pocosToques)) return;
  ppFlota(tr('¡Quedan {n} toques!', { n: PP_CFG.pocosToques }), 270, 300, '#ff8a2a', true);
  play('ppPista'); ppVibra([25]);
}

/* ---------- los paneles con el color del mundo ---------- */
// Un panel de la cabecera o del equipo: blanco translúcido de siempre o, con estilo, el fondo del mundo con su borde de 4 px
function ppPanelDelMundo(c, x, y, w, h, panel) {
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 24);
  if (!panel) { c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill(); c.restore(); return; }
  c.globalAlpha = 0.85; c.fillStyle = panel.fondo; c.fill();
  c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = panel.borde; c.stroke(); c.restore();
}
// La tinta de los rótulos sobre el panel: la de siempre (rosa con borde lila) o blanca con el borde del mundo
function ppTintaPanel(panel) {
  if (!panel) return { rotulo: '#ffe6f4', borde: '#7a3a7a', titulo: '#7a4a8a' };
  return { rotulo: '#fff', borde: panel.borde, titulo: panel.borde };
}
// El borde de un hueco del equipo: rosa (o lila apagado si está vacío) o, con estilo, el borde del mundo
function ppBordeHueco(ocupado, panel) {
  if (panel) return ocupado ? panel.borde : panel.borde + '66';
  return ocupado ? '#ff6ec7' : 'rgba(122,74,138,0.35)';
}

const PP_CABECERA_NIVEL = 180;   // la cabecera de un nivel normal: la barra arriba y el título y los toques debajo (con 960 de alto el tablero empieza en 220)
// ¿sale el panel «Tu equipo»? En un nivel, al abrirse el equipo (tarea #140; antes, desde el primer amigo de la ruta); en un duelo del camino, si llevas equipo de Duelos
function ppHayPanelEquipo(P, duelo) {
  if (duelo) return ppEquipoNivel(P.T.d).length > 0;
  return ppPrimerosVe('equipo');   // Lola está en el equipo desde el principio: el panel sale al abrirse el equipo (nivel de PP_CFG.primeros)
}
// bajo la barra de un nivel normal: los toques a la derecha y el título con sus estrellas (y si es jefe o difícil) a la izquierda
function ppCabeceraNivel(c, T, panel, tinta) {
  const quedan = T.limite - T.toques, col = quedan < 0 ? '#ff5a5a' : quedan <= 1 ? '#ffd64a' : '#fff';
  ppPintaToques(c, T, col, panel, tinta, 82);
  ppTextoCabe(c, T.titulo || '', 135, 126, 34, 200, '#ffd64a', tinta.titulo);
  const est = ppEstrellas(T); for (let k = 0; k < 3; k++) ppEstrella(c, 105 + k * 30, 160, 28, k < est);
  if (T.d && T.d.jefe) ppTextoCabe(c, tr('¡Pocos toques extra!'), 135, 186, 22, 210, '#ff8a2a', '#fff');
  else if (T.d && T.d.dificil) ppTextoCabe(c, tr('¡Nivel difícil!'), 135, 186, 22, 210, '#ff6ec7', '#fff');
}
function ppPintaMarcador(c, t) {
  const P = PP_P, panel = ppEstiloDeTablero(P.T).panel, tinta = ppTintaPanel(panel), duelo = !!(P.T && P.T.nim);
  ppPanelDelMundo(c, 20, 18, 500, duelo ? PP_CABECERA_DUELO : PP_CABECERA_NIVEL, panel);
  const dano = PP_FX.dano;
  if (duelo) {   // nivel duelo: los corazones y el monedero de antes, y el rival, el turno y la regla (js/comun/nim/nimnivel.js); el equipo, abajo
    const vidas = ppVidas();
    const rotos = ppCorazonesRotos(vidas, dano);
    for (let i = 0; i < PP_CFG.vida; i++) { if (dano > 0 && PP_CORAZON_ROTO.rompe(rotos, i)) ppCorazonRoto(c, 44 + i * 40, 52, 34, 1 - dano); else ppCorazon(c, 44 + i * 40, 52, 34, i < vidas); }   // el perdido se rompe (tarea 882)
    ppPintaMonedero(c, 28, 88);   // bajo los corazones (la pausa va arriba a la derecha: Daniel, 17-11-2026)
    ppMarcadorNim(c, P.T, t);
  } else {
    // arriba, la barra de corazones, monedas y perlas (tarea #373, js/comun/pantallas/barra-recursos.js); debajo, el título con sus estrellas a la
    // izquierda y los toques a la derecha, junto a la pausa, que baja a esta fila (PP_BARRA_REGLAS.pausaBaja)
    ppBarraRecursos(c, 'nivel', 270, 56, { dano });
    if (P.T) ppCabeceraNivel(c, P.T, panel, tinta);
  }
  if (!ppHayPanelEquipo(P, duelo)) return;
  // el equipo, abajo: cada hueco con su slime, su pasiva y una barra de lo que le falta para actuar
  const n = P.T ? P.T.n : 3, y0 = ppEquipoY(n);
  ppPanelDelMundo(c, 20, y0 - 22, 500, ppFilaBajoTablero(P.T) ? 160 : 178, panel);   // bajo las ayudas, algo más bajito: cabe en un móvil corto
  ppTexto(c, tr('Tu equipo'), 270, y0 - 2, 24, tinta.rotulo, 'center', tinta.borde);
  const eq = ppEquipoNivel(P.T && P.T.d);   // el equipo del modo del nivel
  for (let k = 0; k < ppHuecosNivel(); k++) ppPintaHuecoEquipo(c, P, eq[k], ppHuecoEquipo(k, n), t, panel);
}
// un hueco de «Tu equipo»: la caja con su slime y, debajo, su pasiva y su barra (o su rótulo si está listo, nueva dificultad)
function ppPintaHuecoEquipo(c, P, id, [x, y], t, panel) {
  const esc = ppEscalaEquipo(), bril = id ? PP_FX.brilla[id] || 0 : 0, lat = id ? ppPulsarLatido(id, t) : 0, br = Math.max(bril, lat);   // `lat`: el listo de la nueva dificultad, dorado y botando (js/comun/partida/pulsar.js)
  c.save(); c.translate(x, y - lat * 8 * esc); c.scale(esc * (1 + br * 0.25), esc * (1 + br * 0.25));
  c.beginPath(); c.roundRect(-44, -44, 88, 88, 18); c.fillStyle = br ? `rgba(255,214,74,${0.3 + br * 0.5})` : id ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = ppBordeHueco(!!id, panel); c.stroke();
  const fuera = id && P.T && P.T.lo && ppHabDescansan();   // en pesadilla los amigos no ayudan: en gris y con el sello de DESPEDIDO encima
  if (fuera) { c.globalAlpha = 0.5; c.filter = 'grayscale(1)'; }
  if (id && !PP_FX.vuelos.some(v => v.id === id)) ppSlimeRepuestoOImagen(c, id, 0, -4 - br * 14, 30, t, 1);
  c.globalAlpha = 1; c.filter = 'none';
  if (fuera) ppSelloDespedido(c, 0, 0, 92);
  c.restore();
  if (id) ppPintaPieHueco(c, P, id, x, y, esc);
}
// bajo la caja del hueco: su pasiva y su barra (o su rótulo si está listo o armado)
function ppPintaPieHueco(c, P, id, x, y, esc) {
  const nom = tr(ppSlimeDe(id).pasiva); c.font = `700 ${Math.round(19 * PP_LETRA)}px ${PP_FUENTE}`; const w = c.measureText(nom).width;
  const cabe = 100 * esc; ppTexto(c, nom, x, y + 62, w > cabe ? Math.floor(19 * cabe / w) : 19, '#fff');   // los nombres largos encogen para no pisar al vecino
  if (ppPulsarRotulo(c, id, x, y)) return;   // listo o armado: un rótulo en el lugar de la barra
  const fx = ppFxNivel(id), parte = ppPulsarParte(P, id, fx);
  if (parte === null) return;
  c.fillStyle = '#1a1030'; c.beginPath(); c.roundRect(x - 36, y + 32, 72, 10, 5); c.fill();
  c.fillStyle = fx.salta ? '#ff6ec7' : '#5be7ff'; c.beginPath(); c.roundRect(x - 36, y + 32, Math.max(10, 72 * parte), 10, 5); c.fill();
}
// el sello de DESPEDIDO (el tampón rojo de Fans of Rouflage): torcido, con su marco doble, sobre el hueco del amigo
function ppSelloDespedido(c, x, y, ancho) {
  c.save(); c.translate(x, y); c.rotate(-0.22); c.scale(ancho / 100, ancho / 100);
  c.beginPath(); c.roundRect(-48, -18, 96, 36, 6); c.fillStyle = 'rgba(255,240,244,0.88)'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = '#1a1030'; c.stroke();
  c.lineWidth = 2.6; c.strokeStyle = '#ff4b5c'; c.strokeRect(-43, -13, 86, 26);
  const txt = tr('DESPEDIDO'); c.font = `700 16px ${PP_FUENTE}`; const w = c.measureText(txt).width;
  if (w > 78) c.scale(78 / w, 78 / w);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff4b5c'; c.fillText(txt, 0, 1);
  c.restore();
}
// el centro del hueco k del equipo (para pintarlo y para que el slime salga volando desde ahí)
// con huecos comprados (5 o 6) se juntan y encogen un poco para caber
const ppEscalaEquipo = () => Math.min(1, 470 / ppHuecosNivel() / 110);
function ppHuecoEquipo(k, n) { const y0 = ppEquipoY(n), nh = ppHuecosNivel(); return [270 + (k - (nh - 1) / 2) * 110 * ppEscalaEquipo(), y0 + 62]; }
// la altura del rótulo «Tu equipo»: bajo el tablero o, si el nivel tiene ayudas, bajo ellas (tarea #269, css/ayudas.css)
function ppEquipoY(n) { const g = ppGeomBase(n); return g.y + g.lado + (ppFilaBajoTablero(PP_P && PP_P.T) ? 160 : 60); }

;
// Fans of Pop · LA BARRA DE CORAZONES, MONEDAS Y PERLAS, las reglas (dominio puro, tarea #373; Pepins eligió el boceto A el 25-11-2026,
// reportes 53, 55 y 60): qué grupos salen en cada pantalla, cómo se escriben las cifras, dónde va cada pieza dentro de la pastilla y
// cuándo baja el botón de pausa. Sin dibujo ni reloj: el lienzo y el HTML están en js/comun/pantallas/barra-recursos.js.
'use strict';
const PP_BARRA_REGLAS = Object.freeze((() => {
  // los grupos de cada pantalla, en orden; el «+» de la tienda solo en el camino (en Memoria no se gastan corazones)
  const GRUPOS = Object.freeze({
    camino: Object.freeze(['corazones', 'monedas', 'perlas', 'mas']),
    nivel: Object.freeze(['corazones', 'monedas', 'perlas']),
    memoria: Object.freeze(['monedas', 'perlas']),
    victoria: Object.freeze(['corazones', 'monedas', 'perlas']),
  });
  const grupos = pantalla => GRUPOS[pantalla] || Object.freeze([]);
  // las medidas de la pastilla en el lienzo (540 de ancho), a escala 1; si no cabe en `maximo`, se encoge entera
  const MEDIDAS = Object.freeze({ alto: 64, corazon: 36, icono: 36, hueco: 6, sep: 2, margenSep: 12, mas: 36, margenMas: 10, bordeIzq: 16, bordeDer: 12, maximo: 500 });

  // una cifra con los puntos de los miles (1.234); de 100.000 en adelante, corta: 123K y 1,2M. Lo que no es un número válido, 0
  function cifra(n) {
    const v = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    if (v >= 1e6) return String(Math.floor(v / 1e5) / 10).replace('.', ',') + 'M';
    if (v >= 1e5) return Math.floor(v / 1e3) + 'K';
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // el ancho de una pieza: los corazones (`anchos.vidas`, 5 si no dice), un icono con su cifra (`anchos` trae lo que mide cada cifra) o el «+»
  function anchoPieza(tipo, anchos, M) {
    if (tipo === 'corazones') return (Number.isInteger(anchos.vidas) && anchos.vidas > 0 ? anchos.vidas : 5) * M.corazon;
    if (tipo === 'mas') return M.mas;
    return M.icono + M.hueco + Math.max(0, Number(anchos[tipo]) || 0);
  }
  // dónde va cada pieza, desde el borde izquierdo de la pastilla: un separador entre grupos y el «+» al final, sin separador.
  // Devuelve { ancho, alto, esc, piezas: [{ tipo, x, w }] }; esc (≤ 1) encoge la pastilla entera si pasa de `maximo`
  function medidas(lista, anchos = {}, maximo = MEDIDAS.maximo) {
    const M = MEDIDAS, piezas = [];
    let x = M.bordeIzq;
    lista.forEach((tipo, k) => {
      if (k > 0 && tipo !== 'mas') { piezas.push(Object.freeze({ tipo: 'sep', x: x + M.margenSep, w: M.sep })); x += M.sep + 2 * M.margenSep; }
      if (tipo === 'mas') x += M.margenMas;
      const w = anchoPieza(tipo, anchos, M);
      piezas.push(Object.freeze({ tipo, x, w }));
      x += w;
    });
    const ancho = x + M.bordeDer, esc = ancho > maximo ? maximo / ancho : 1;
    return Object.freeze({ ancho, alto: M.alto, esc, piezas: Object.freeze(piezas) });
  }

  // la etiqueta que cuelga bajo los corazones: 'infinitas' (el tiempo que les queda, tarea 410), 'corazon' (el reloj del
  // siguiente, si falta alguno) o null (ninguna)
  const etiqueta = (vidas, max, infinitas) => (infinitas === true ? 'infinitas' : vidas < max ? 'corazon' : null);
  // la pausa baja a la segunda fila en un nivel normal (la barra ocupa la de arriba entera); en los duelos sigue arriba
  const pausaBaja = (pantalla, duelo) => pantalla === 'sala' && !duelo;
  // el nombre del mundo y la estrella del camino, centrados juntos en `centro`: { xNombre, xChip } (el nombre, centrado en xNombre)
  function nombreConEstrella(anchoNombre, anchoChip, centro, hueco = 12) {
    const total = anchoNombre + hueco + anchoChip, x0 = centro - total / 2;
    return Object.freeze({ xNombre: x0 + anchoNombre / 2, xChip: x0 + anchoNombre + hueco });
  }
  // el tamaño de letra del nombre del mundo: el normal, o menor si con la estrella no cabe en el hueco entre los botones de los lados (360 de ancho)
  function tamNombre(tam, anchoNombre, anchoChip, hueco = 12, disponible = 360) {
    const sitio = disponible - hueco - anchoChip;
    return anchoNombre <= sitio ? tam : Math.max(14, Math.floor(tam * sitio / anchoNombre));
  }
  return { GRUPOS, MEDIDAS, grupos, cifra, medidas, etiqueta, pausaBaja, nombreConEstrella, tamNombre };
})());

;
// Fans of Pop · LA BARRA DE CORAZONES, MONEDAS Y PERLAS (tarea #373, boceto A de Pepins, 25-11-2026): una sola pastilla blanca centrada,
// con los corazones, las monedas y las perlas a la misma altura y separadores punteados; el reloj del siguiente corazón cuelga como una
// etiqueta bajo los corazones y, en el camino, el «+» de la tienda va dentro, al final. La misma pieza en el camino, el nivel y
// Memoria (en el lienzo) y en la victoria (en HTML, js/comun/victoria/victoria-panel.js). Qué sale y dónde lo dicen las reglas (js/comun/pantallas/barra-recursos-reglas.js).
'use strict';
const PP_BARRA_TINTA = Object.freeze({ fondo: '#fff', borde: '#ffb3d6', sombra: '#f4a5cb', cifra: '#7a4a8a', puntos: '#f3bfd9', reloj: '#ff6eb5', relojBorde: '#c43a84' });
const PP_BARRA_LETRA = 26;   // la letra de las cifras en el lienzo (la misma en monedas y perlas)
const ppBarraFuente = () => `700 ${PP_BARRA_LETRA}px ${PP_FUENTE}`;

// la pausa baja bajo la barra en un nivel normal; en un nivel con duelo, no (PP_BARRA_REGLAS.pausaBaja)
const ppBarraPausaBaja = pantalla => PP_BARRA_REGLAS.pausaBaja(pantalla, !!(PP_P && PP_P.T && PP_P.T.nim));

/* ---------- en el lienzo ---------- */
// las piezas, cada una en su sitio (coordenadas de la pastilla, a escala 1); `mid` es la mitad del alto
function ppBarraCorazones(c, p, mid, opc) {
  const vidas = ppVidas(), llenos = ppInfinitas() ? PP_CFG.vida : vidas, dano = opc.dano || 0, paso = PP_BARRA_REGLAS.MEDIDAS.corazon;
  const rotos = ppCorazonesRotos(vidas, dano);
  for (let i = 0; i < PP_CFG.vida; i++) {
    const x = p.x + paso / 2 + i * paso;
    if (dano > 0 && PP_CORAZON_ROTO.rompe(rotos, i)) ppCorazonRoto(c, x, mid, 38, 1 - dano);   // los que se acaban de perder se rompen (tarea 882)
    else ppCorazon(c, x, mid, 38, i < llenos);   // el dibujo trae aire: a 38 se ve del alto de la moneda, sin montarse
  }
}
function ppBarraCifra(c, p, mid, pinta, txt) {
  pinta(c, p.x + PP_BARRA_REGLAS.MEDIDAS.icono / 2, mid, 34);   // la moneda y la perla llenan su dibujo: a 34 miden lo que un corazón
  c.font = ppBarraFuente(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = PP_BARRA_TINTA.cifra;
  c.fillText(txt, p.x + PP_BARRA_REGLAS.MEDIDAS.icono + PP_BARRA_REGLAS.MEDIDAS.hueco, mid + 2);
}
function ppBarraSeparador(c, p, mid) {
  c.fillStyle = PP_BARRA_TINTA.puntos;
  for (let y = -14; y <= 10; y += 8) { c.beginPath(); c.roundRect(p.x, mid + y, p.w, 4, 1); c.fill(); }
}
// el «+» verde de la tienda, como el de siempre
function ppBarraMas(c, p, mid) {
  const x = p.x + p.w / 2;
  c.beginPath(); c.arc(x, mid, 16, 0, Math.PI * 2); c.fillStyle = '#4fc964'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#26924a'; c.stroke();
  c.fillStyle = '#fff'; c.fillRect(x - 8, mid - 2.5, 16, 5); c.fillRect(x - 2.5, mid - 8, 5, 16);
}
function ppBarraPieza(c, p, mid, txt, opc) {
  if (p.tipo === 'corazones') ppBarraCorazones(c, p, mid, opc);
  else if (p.tipo === 'monedas') ppBarraCifra(c, p, mid, ppMoneda, txt.monedas);
  else if (p.tipo === 'perlas') ppBarraCifra(c, p, mid, ppPerla, txt.perlas);
  else if (p.tipo === 'sep') ppBarraSeparador(c, p, mid);
  else if (p.tipo === 'mas') ppBarraMas(c, p, mid);
}
// la etiqueta rosa que cuelga bajo los corazones (x: su borde izquierdo; y: su centro): el reloj del siguiente corazón o, con
// corazones infinitos, su dibujo y el tiempo que les queda, latiendo un poco (tarea 410). Devuelve su ancho y su alto
function ppBarraReloj(c, x, y, esc, tipo) {
  const inf = tipo === 'infinitas', txt = inf ? ppInfinitasReloj() : tr('+1 en {t}', { t: ppReloj(ppFaltaVida()) });
  const tam = Math.round(17 * esc), ico = inf ? 24 * esc : 0;
  c.font = `700 ${tam}px ${PP_FUENTE}`;
  const w = c.measureText(txt).width + 18 * esc + ico, h = 26 * esc, late = inf && !REDUCED ? 1 + Math.sin(Date.now() / 250) * 0.04 : 1;
  c.save(); c.translate(x + w / 2, y); c.scale(late, late); c.translate(-x - w / 2, -y);
  c.beginPath(); c.roundRect(x, y - h / 2 + 3 * esc, w, h, h / 2); c.fillStyle = PP_BARRA_TINTA.relojBorde; c.fill();
  c.beginPath(); c.roundRect(x, y - h / 2, w, h, h / 2); c.fillStyle = PP_BARRA_TINTA.reloj; c.fill(); c.lineWidth = 3 * esc; c.strokeStyle = '#fff'; c.stroke();
  if (inf) ppDibujaEn(c, 'i-infinito', x + 5 * esc + ico / 2, y, ico + 4 * esc, true);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + (w + ico) / 2, y + 1);
  c.restore();
  return { w, h };
}
// La barra de `pantalla` ('camino', 'nivel', 'memoria') centrada en (cx, cy). opc: { dano, maximo }.
// Devuelve dónde quedó cada cosa, en coordenadas del lienzo: { corazones: [{x, y, r}], monedas: {x, y}, perlas: {x, y}, mas: {x, y, r}, reloj: {x, y, w, h, tipo}, abajo }
function ppBarraRecursos(c, pantalla, cx, cy, opc = {}) {
  const R = PP_BARRA_REGLAS, txt = { monedas: R.cifra(SAVE.monedas), perlas: R.cifra(SAVE.perlas || 0) };
  c.font = ppBarraFuente();
  const L = R.medidas(R.grupos(pantalla), { monedas: c.measureText(txt.monedas).width, perlas: c.measureText(txt.perlas).width, vidas: PP_CFG.vida }, opc.maximo);
  const x0 = cx - L.ancho * L.esc / 2, y0 = cy - L.alto * L.esc / 2, mid = L.alto / 2;
  c.save(); c.translate(x0, y0); c.scale(L.esc, L.esc);
  c.fillStyle = PP_BARRA_TINTA.sombra; c.beginPath(); c.roundRect(0, 6, L.ancho, L.alto, mid); c.fill();
  c.fillStyle = PP_BARRA_TINTA.fondo; c.beginPath(); c.roundRect(0, 0, L.ancho, L.alto, mid); c.fill();
  c.lineWidth = 5; c.strokeStyle = PP_BARRA_TINTA.borde; c.stroke();
  for (const p of L.piezas) ppBarraPieza(c, p, mid, txt, opc);
  c.restore();
  const S = ppBarraSitios(L, x0, y0);
  if (S.reloj) Object.assign(S.reloj, ppBarraReloj(c, S.reloj.x, S.reloj.y, L.esc, S.reloj.tipo));
  ppBarraBote(c, L, S, x0, y0);
  return S;
}
// el bote de corazones de amigos (tarea 756, js/comun/amigos/bote-reglas.js): una etiqueta dorada colgada bajo los corazones, a la derecha
// del reloj, solo si hay algo dentro y con su interruptor (ppAmigosBote)
function ppBarraBote(c, L, S, x0, y0) {
  const cor = L.piezas.find(p => p.tipo === 'corazones'), n = ppBote(), e = L.esc;
  if (!cor || n <= 0 || !ppAmigosBote()) return;
  const x = S.reloj ? S.reloj.x + S.reloj.w + 6 * e : x0 + (cor.x - 4) * e, y = y0 + (L.alto + 4) * e;
  const txt = tr('Bote {n}', { n }), tam = Math.round(17 * e), ico = 22 * e, h = 26 * e;
  c.save();
  c.font = `700 ${tam}px ${PP_FUENTE}`;
  const w = c.measureText(txt).width + 18 * e + ico;
  c.beginPath(); c.roundRect(x, y - h / 2 + 3 * e, w, h, h / 2); c.fillStyle = '#c48a00'; c.fill();
  c.beginPath(); c.roundRect(x, y - h / 2, w, h, h / 2); c.fillStyle = '#ffc21a'; c.fill(); c.lineWidth = 3 * e; c.strokeStyle = '#fff'; c.stroke();
  const im = PP_IMG['ab-corazon'];   // el corazón del bote de Yoshi (preparar_amigos.py); si no ha llegado, el de siempre
  if (im) c.drawImage(im, x + 6 * e, y - ico * im.height / im.width / 2, ico, ico * im.height / im.width); else ppCorazon(c, x + 6 * e + ico / 2, y, ico, true);
  c.fillStyle = '#5a2a00'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + (w + ico) / 2, y + 1);
  c.restore();
  S.bote = { x, y, w, h };
  if (!S.reloj) S.abajo += 18 * e;
}
// dónde quedó cada pieza (para los toques y para lo que vuela hasta la barra) y, si falta algún corazón, dónde cuelga el reloj
function ppBarraSitios(L, x0, y0) {
  const e = L.esc, cy = y0 + L.alto * e / 2, en = x => x0 + x * e, S = { corazones: [], abajo: y0 + (L.alto + 6) * e };
  for (const p of L.piezas) {
    if (p.tipo === 'corazones') for (let i = 0; i < PP_CFG.vida; i++) S.corazones.push({ x: en(p.x + (i + 0.5) * PP_BARRA_REGLAS.MEDIDAS.corazon), y: cy, r: PP_BARRA_REGLAS.MEDIDAS.corazon / 2 * e + 1 });
    else if (p.tipo === 'mas') S.mas = { x: en(p.x + p.w / 2), y: cy, r: (PP_BARRA_REGLAS.MEDIDAS.mas / 2 + 10) * e };   // el botón y un margen para el pulgar, a la escala de la barra
    else if (p.tipo !== 'sep') S[p.tipo] = { x: en(p.x + PP_BARRA_REGLAS.MEDIDAS.icono / 2), y: cy };
  }
  const cor = L.piezas.find(p => p.tipo === 'corazones');
  const tipo = cor ? PP_BARRA_REGLAS.etiqueta(ppVidas(), PP_CFG.vida, ppInfinitas()) : null;
  if (tipo) { S.reloj = { x: en(cor.x - 4), y: y0 + (L.alto + 4) * e, tipo }; S.abajo += 18 * e; }
  return S;
}

// el nombre del mundo en la cabecera del camino con su chip de estrellas al lado, centrados juntos; devuelve dónde quedó la estrella
function ppBarraNombreMundo(c, texto, y, borde, estrellas) {
  const cuenta = PP_BARRA_REGLAS.cifra(estrellas);
  c.font = `700 20px ${PP_FUENTE}`;
  const anchoChip = 46 + c.measureText(cuenta).width;
  c.font = `700 ${Math.round(28 * PP_LETRA)}px ${PP_FUENTE}`;
  const tam = PP_BARRA_REGLAS.tamNombre(28, c.measureText(texto).width, anchoChip);   // un nombre largo encoge para no pisar los botones de los lados
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const anchoNombre = c.measureText(texto).width, sitio = PP_BARRA_REGLAS.nombreConEstrella(anchoNombre, anchoChip, 270);
  ppTexto(c, texto, sitio.xNombre, y, tam, '#fff', 'center', borde);
  c.beginPath(); c.roundRect(sitio.xChip, y - 14, anchoChip, 28, 14); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f6d36a'; c.stroke();
  ppEstrella(c, sitio.xChip + 17, y, 26, true);
  c.font = `700 20px ${PP_FUENTE}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = PP_BARRA_TINTA.cifra; c.fillText(cuenta, sitio.xChip + 34, y + 1);
  return { x: sitio.xChip + 17, y };
}

/* ---------- en HTML (la victoria y el pase) ---------- */
// las mismas piezas; conserva las clases que buscan las monedas que vuelan y las cifras que cuentan (js/comun/victoria/victoria-panel.js, js/comun/pase/pase.js)
function ppBarraRecursosHtml(monedas) {
  const R = PP_BARRA_REGLAS, llenos = ppInfinitas() ? PP_CFG.vida : Math.min(PP_CFG.vida, ppVidas());
  const pieza = {
    corazones: () => `<div class="pp-vic-vidas">${Array.from({ length: PP_CFG.vida }, (_, k) => `<span class="pp-vic-vida${k < llenos ? '' : ' pp-vacia'}">${ppIcono('i-vida', 46, '#ff6e8a')}</span>`).join('')}</div>`,
    monedas: () => `<div class="pp-vic-caja pp-vic-caja-mon">${ppIcono('i-moneda', 34)}<b class="pp-vic-mon">${R.cifra(monedas)}</b></div>`,
    perlas: () => `<div class="pp-vic-caja pp-vic-caja-per">${ppIcono('i-perla', 34, '#ffd1ec')}<b class="pp-vic-per">${R.cifra(SAVE.perlas || 0)}</b></div>`,
  };
  return `<div class="pp-vic-arriba">${R.grupos('victoria').map(g => pieza[g]()).join('<i class="pp-vic-sep"></i>')}</div>`;
}

;
// Fans of Pop · CORTINILLA (dominio): cuándo sale la cortinilla de entrada a un nivel con duelo y cómo avanza en el tiempo. Todo son
// funciones puras (sin reloj, azar, SAVE ni dibujo): el dibujo está en pintar-cortinilla.js. ADR 098 (tarea #18, Arkioner, 11-11-2026; ampliada a los difíciles el mismo día).
// ADR 100 (tarea #42, 12-11-2026): ya no acaba sola ni con un toque: se queda puesta hasta que se pulsa el botón ¡A JUGAR!, y entonces sale.
// Tarea #181 (Pepins, 19-11-2026): un toque en cualquier sitio la completa al momento (todo puesto y el botón a la vista) y avanza por
// reloj, no por imágenes: en un móvil lento no pasa de unos 2,6 s.
'use strict';
const PP_CORTINILLA = Object.freeze((() => {
  const ENTRA = [0, 0.32], FIGURAS = [0.22, 0.64], ETIQUETA = [0.45, 0.7], BOTON = [2.3, 2.6];   // el botón sale cuando acaban las viñetas
  const SALIDA = 0.32;   // segundos que tarda en irse una vez pulsado el botón
  const SALTO_MAX = 0.25;   // lo más que avanza de una vez: si la pestaña estuvo oculta, no se salta la entrada de golpe
  const PASOS = [1.09, 1.5, 1.98], PASO_DUR = 0.26, VS = { desde: 0.7, pico: 0.93, asienta: 1.09, escala: 1.35 };
  const tramo = (t, [a, b]) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const lerp = (a, b, k) => a + (b - a) * k;
  // La cortinilla es de los niveles con duelo (los jefes y los difíciles): en Pesadilla siguen la regla del «Lights Out», sin duelo, y no sale
  const salePara = d => !!(d && d.nim);
  const tipoDe = d => (d.jefe ? 'jefe' : 'duelo');   // el rótulo: «¡NIVEL JEFE!» o «¡DUELO!»
  const rivalDe = d => d.nim.rival;   // 'ceo' o 'ceoespacial'
  // el panel del jefe en el VS con perfiles (tarea #41, ADR 130): no compra nada, lleva siempre lo mismo. Frase y título son suyos
  // (no están en el catálogo del jugador); el resto son ids del catálogo. Un rival desconocido lleva lo del CEO.
  const JEFES = Object.freeze({
    ceo: Object.freeze({ marco: 'estrellas', fondo: 'feria', frase: 'Aquí mando yo.', titulo: 'CEO de MicroBlizz' }),
    ceoespacial: Object.freeze({ marco: 'estrellas', fondo: 'espacio', frase: 'En el espacio nadie oye tu pop.', titulo: 'CEO en órbita' }),
  });
  // el compañero escondido al que se reta por su burbuja arcoíris (tarea #329): no es un jefe, lleva lo suyo
  const ESCONDIDO = Object.freeze({ marco: 'sencillo', fondo: 'jardin', frase: '¡A que no me pillas!', titulo: 'Compañero escondido' });
  // `propio`: un jefe disfrazado de la región 2 (PP_JEFES) trae su frase y su título; su marco y su fondo, los del CEO
  function perfilJefe(rival, escondido = false, propio = null) {
    const j = escondido ? ESCONDIDO : JEFES[rival] || (propio ? { ...JEFES.ceo, frase: propio.frase, titulo: propio.titulo } : JEFES.ceo);
    return Object.freeze({ perfil: Object.freeze({ personaje: rival, marco: j.marco, fondo: j.fondo, frase: 'jefe', titulo: 'jefe', pegatinas: Object.freeze([]), efecto: 'normal', entrada: 'normal' }),
      frase: j.frase, titulo: j.titulo });
  }
  const golpeVs = t => (t < VS.desde ? 0 : t < VS.pico ? lerp(0, VS.escala, (t - VS.desde) / (VS.pico - VS.desde)) : t < VS.asienta ? lerp(VS.escala, 1, (t - VS.pico) / (VS.asienta - VS.pico)) : 1);
  // todo lo que se ve en el segundo t: de 0 (fuera) a 1 (puesto); `vs` es la escala del VS (pasa de 1 al golpearlo).
  // `salida` son los segundos desde que se pulsó el botón (null mientras espera): la cortinilla se queda puesta hasta entonces
  function fotograma(t, salida = null) {
    const fuera = salida === null ? 1 : 1 - tramo(salida, [0, SALIDA]);
    return {
      boton: tramo(t, BOTON) * fuera,
      panel: tramo(t, ENTRA) * fuera, figuras: tramo(t, FIGURAS) * fuera, etiqueta: tramo(t, ETIQUETA) * fuera,
      vs: golpeVs(t) * fuera, pasos: PASOS.map(a => tramo(t, [a, a + PASO_DUR]) * fuera), golpe: t >= VS.pico,
    };
  }
  const puedePulsar = t => t >= BOTON[0];
  const terminada = salida => salida !== null && salida >= SALIDA;
  // el tiempo que avanza con una imagen que tardó `real` segundos (por reloj, con tope) y el instante tras un toque: todo puesto
  const paso = real => Math.min(SALTO_MAX, Math.max(0, real || 0));
  const completa = t => Math.max(t, BOTON[1]);
  return { puedePulsar, salePara, tipoDe, rivalDe, perfilJefe, fotograma, terminada, paso, completa };
})());

;
// Fans of Pop · LOS ADORNOS DEL DUELO (dominio; tarea #41, ADR 130, nodo n8): las reglas de lo que se luce en partida con el perfil de
// jugador: lanzar pegatinas (y cuáles se aceptan del rival), qué efecto de pop sale en cada pop y cómo entra cada panel en el VS.
// Funciones puras: sin reloj (el momento llega como `ahora`, en segundos), azar, SAVE, red ni dibujo. El dibujo y los botones, en
// js/modos/duelo/duelo-adornos.js. Los errores son resultados con nombre: no_la_tienes, espera, no_vale.
'use strict';
const PP_ADORNOS = Object.freeze((() => {
  const PAUSA = 2;   // segundos entre pegatina y pegatina (para que nadie llene la pantalla del otro)
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const tiene = (perfil, id) => !!(perfil && Array.isArray(perfil.pegatinas) && typeof id === 'string' && perfil.pegatinas.includes(id));
  const libre = (ultimo, ahora) => ultimo === null || ultimo === undefined || ahora - ultimo >= PAUSA;
  // lanzar una de tus pegatinas: solo las que llevas puestas y no más de una cada PAUSA segundos
  function lanzar(perfil, id, ultimo, ahora) {
    if (!tiene(perfil, id)) return error('no_la_tienes');
    if (!libre(ultimo, ahora)) return error('espera');
    return ok({ id, mensaje: Object.freeze({ t: 'pegatina', id }) });
  }
  // la pegatina que manda el rival: solo una de las que lleva en su perfil (el comprobado por el servidor) y con la misma pausa
  function recibir(perfilRival, m, ultimo, ahora) {
    if (!m || m.t !== 'pegatina' || !tiene(perfilRival, m.id)) return error('no_vale');
    if (!libre(ultimo, ahora)) return error('espera');
    return ok({ id: m.id });
  }
  // el efecto de pop de quien revienta: el tuyo, el de tu rival (persona) o el normal (el CEO no compra)
  function efectoDe(quien, mio, rival) {
    const p = quien === 'yo' ? mio : quien === 'rival' ? rival : null;
    return (p && typeof p.efecto === 'string' && p.efecto) || 'normal';
  }
  // cómo está un panel del VS mientras entra (`a` de 0 a 1): desplazamiento hacia fuera de su lado (dx, en px, ya con su signo
  // aplicado por quien pinta), altura (dy), giro (vueltas en radianes) y escala. La normal se desliza desde su lado.
  const ENTRADAS = Object.freeze({
    normal: a => ({ dx: (1 - a) * 320, dy: 0, giro: 0, escala: 1 }),
    salto: a => ({ dx: (1 - a) * 320, dy: -Math.sin(a * Math.PI) * 140, giro: 0, escala: 1 }),
    giro: a => ({ dx: (1 - a) * 200, dy: 0, giro: (1 - a) * Math.PI * 2, escala: 0.3 + 0.7 * a }),
    nube: a => ({ dx: 0, dy: (1 - a) * 520, giro: 0, escala: 1 }),
  });
  function entrada(tipo, a) {
    const k = Math.min(1, Math.max(0, a));
    return Object.freeze((ENTRADAS[tipo] || ENTRADAS.normal)(k));
  }
  // dónde cae una pegatina (reporte 88, tarea 632: antes caían siempre en el mismo sitio): al azar en el lado del rival. La tuya
  // (lado -1) cae arriba, donde está tu rival; la suya (lado 1) cae abajo, en tu lado. `u` y `v` son dos números de 0 a 1 que pone
  // quien llama (el azar no entra aquí); `alto` es el alto del lienzo (540 de ancho). Deja sitio para la pegatina grande (180 px).
  const CAIDA = Object.freeze({ x0: 110, x1: 430, arriba: [0.2, 0.38], abajo: [0.56, 0.74] });
  const entre = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, Number(k) || 0));
  function destino(lado, u, v, alto) {
    const [y0, y1] = lado < 0 ? CAIDA.arriba : CAIDA.abajo;
    return Object.freeze({ x: Math.round(entre(CAIDA.x0, CAIDA.x1, u)), y: Math.round(alto * entre(y0, y1, v)) });
  }
  return { PAUSA, lanzar, recibir, efectoDe, entrada, destino };
})());

;
// Fans of Pop · CORTINILLA (dibujo y manejo): la cortinilla de los niveles con duelo, jefes y difíciles (ADR 098), pintada en el lienzo
// encima de la sala. Estilo cozy del boceto A que eligió Pepins (16-11-2026, tarea #71): velo rosa sobre el fondo del mundo, cinta con el
// título, Lola («Tú») y el rival sobre cojines con su nombre, el VS dentro de una burbuja y la regla en la tarjeta «Así se gana».
// Mientras sale, el nivel espera (tutorial, ayudita y primer turno del rival); solo el botón ¡A JUGAR! la quita (ADR 100); un toque fuera
// del botón la completa (tarea #181).
// Lo que decide cuándo sale y cómo avanza está en cortinilla.js (puro).
'use strict';
// `yo` y `otro`: los paneles del VS con perfiles ({ perfil, cat, nombre }; tarea #41, ADR 130); null con el flag cerrado (Lola fija)
const PP_CORT = { activa: false, t: 0, rival: 'ceo', tipo: 'jefe', golpe: false, salida: null, alTerminar: null, yo: null, otro: null };
const ppCortActiva = () => PP_CORT.activa && (PP_PANT.actual === 'sala' || PP_PANT.actual === 'duelo');   // si saliste del nivel a medias, ya no cuenta
// `rival` (opcional): el panel de una persona en los duelos contra gente ({ perfil, cat, nombre }); sin él, el del jefe
function ppCortEmpieza(d, alTerminar, rival = null) {
  Object.assign(PP_CORT, { activa: true, t: 0, rival: PP_CORTINILLA.rivalDe(d), regla: (d.nim && d.nim.regla) || null, esc: !!d.esc, tipo: PP_CORTINILLA.tipoDe(d), golpe: false, salida: null, alTerminar });
  ppCortPaneles(rival);
  ppLolaAparca();   // si Lola estaba hablando, se calla y vuelve al pulsar ¡A JUGAR! (ppEmpiezaNivel)
  ppCortBoton();
  ppSintonia('popCortinilla');   // la presentación: suena una vez (js/comun/dibujo/cancion-cortinilla.js)
}
// los dos paneles del VS: el tuyo (lo que llevas puesto y el nombre de la cuenta) y el del rival (una persona o el jefe)
function ppCortPaneles(rival) {
  PP_CORT.yo = PP_CORT.otro = null;
  PP_MI.pideNombre();
  PP_CORT.yo = { perfil: PP_MI.perfil(), cat: PP_MI.cat, get nombre() { return PP_MI.nombre; } };
  PP_CORT.otro = rival || ppCortPanelJefe(PP_CORT.rival);
}
// el jefe: su frase y su título no están en el catálogo del jugador, así que van en un catálogo hecho para él
function ppCortPanelJefe(id) {
  const j = PP_CORTINILLA.perfilJefe(id, PP_CORT.esc, PP_JEFES.de(id)), cat = { ...PP_MI.cat, frase: [{ id: 'jefe', texto: j.frase }], titulo: [{ id: 'jefe', texto: j.titulo }] };
  return { perfil: j.perfil, cat, nombre: tr((ppSlimeDe(id) || PP_SLIMES.ceo).nombre) };
}
// los fondos de los dos paneles del VS de un nivel `d`: el de tu perfil y el del jefe (perfilJefe: el del CEO, el del espacial o el del escondido);
// es lo que hay que tener cargado antes de la cortinilla (PP_CARGA.deFondos, js/comun/partida/carga-dibujos.js)
function ppCortFondos(d) {
  const id = PP_CORTINILLA.rivalDe(d), jefe = PP_CORTINILLA.perfilJefe(id, !!d.esc, PP_JEFES.de(id)).perfil;
  return [PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat), PP_PERFIL.fondoDe(jefe, PP_MI.cat)];
}
// el botón es de DOM (con el estilo de los de Pop): sale cuando acaban las viñetas y se oculta al pulsarlo o al irse la cortinilla
function ppCortBoton() { const b = $pp('#pp-cort-jugar'); if (b) b.hidden = !(PP_CORT.activa && PP_CORT.salida === null && PP_CORTINILLA.puedePulsar(PP_CORT.t)); }
function ppCortPulsa() {
  if (!ppCortActiva() || PP_CORT.salida !== null || !PP_CORTINILLA.puedePulsar(PP_CORT.t)) return;
  PP_CORT.salida = 0; play('select'); ppCortBoton();
}
// un toque fuera del botón la completa al momento: todo puesto y ¡A JUGAR! a la vista (tarea #181); no empieza el duelo
function ppCortCompleta() {
  if (!ppCortActiva() || PP_CORT.salida !== null) return;
  PP_CORT.t = PP_CORTINILLA.completa(PP_CORT.t); ppCortBoton();
}
// entrar en otro nivel apaga la cortinilla que quedara abierta sin su callback
const ppCortCancela = () => { PP_CORT.activa = false; PP_CORT.alTerminar = null; ppCortBoton(); ppSintoniaCorta('popCortinilla'); };
function ppCortTermina() {
  if (!PP_CORT.activa) return;
  PP_CORT.activa = false; ppCortBoton(); ppSintoniaCorta('popCortinilla');   // al quitarse, vuelve la música del nivel (ppMusicaBucle)
  const sigue = PP_CORT.alTerminar; PP_CORT.alTerminar = null;
  if (sigue) sigue();
}
// `real`: los segundos de verdad desde la imagen anterior (la cortinilla va por reloj, tarea #181)
function ppCortAvanza(real) {
  if (!PP_CORT.activa) return;
  const dt = PP_CORTINILLA.paso(real);
  PP_CORT.t += dt; if (PP_CORT.salida !== null) PP_CORT.salida += dt;
  ppCortBoton();
  if (PP_CORTINILLA.fotograma(PP_CORT.t).golpe && !PP_CORT.golpe) { PP_CORT.golpe = true; ppBoing(0.5); ppVibra(25); }
  if (PP_CORTINILLA.terminada(PP_CORT.salida)) ppCortTermina();
}
// parte un texto en líneas que quepan en `ancho`
function ppEnvuelve(c, s, ancho) {
  const lineas = []; let linea = '';
  for (const p of s.split(' ')) {
    const prueba = linea ? linea + ' ' + p : p;
    if (linea && c.measureText(prueba).width > ancho) { lineas.push(linea); linea = p; } else linea = prueba;
  }
  if (linea) lineas.push(linea);
  return lineas;
}
// la regla en tres filas: su número, unas burbujas de Yoshi de muestra y el texto
const PP_CORT_PASOS = [
  { texto: 'Haz pop en las que quieras de una fila', color: '#ff8a2a', burbujas: ['b-menta-abajo', 'b-menta-abajo', 'b-menta-arriba'] },
  { texto: 'Pulsa ¡LISTO! y le toca a tu rival', color: '#4aa8f0', burbujas: ['b-cielo-arriba', 'b-cielo-arriba', 'b-cielo-arriba'] },
  { texto: 'Quien haga pop en la última, pierde', color: '#ff6eb5', burbujas: ['b-rosa-arriba'] },
];
const PP_CORT_FLOTA = [{ k: 'f-estrellita', x: 52, y: 196, l: 52 }, { k: 'f-corazon', x: 488, y: 186, l: 48 }, { k: 'f-nube', x: 474, y: 436, l: 66 }];
const PP_CORT_ROSA = '#c43a84';
// una caja redondeada con relleno, borde y sombra de golosina (como las ventanas de Pop)
function ppCortCaja(c, x, y, w, h, r, relleno, borde, sombra) {
  c.fillStyle = sombra; c.beginPath(); c.roundRect(x, y + 7, w, h, r); c.fill();
  c.fillStyle = relleno; c.strokeStyle = borde; c.lineWidth = 5; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke();
}
function ppCortBurbuja(c, k, x, y, lado) {
  if (ppDibujaEn(c, k, x, y, lado)) return;
  c.fillStyle = '#ffb3d9'; c.beginPath(); c.arc(x, y, lado / 2, 0, Math.PI * 2); c.fill();
}
function ppCortCinta(c, a) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.translate(0, -(1 - a) * 160);
  const g = c.createLinearGradient(0, 92, 0, 162); g.addColorStop(0, '#ffb3d9'); g.addColorStop(1, '#ff6eb5');
  ppCortCaja(c, 105, 92, 330, 70, 22, g, '#fff', PP_CORT_ROSA);
  ppTexto(c, tr(PP_CORT.tipo === 'jefe' ? '¡NIVEL JEFE!' : '¡DUELO!'), 270, 128, 50, '#fff', 'center', PP_CORT_ROSA);
  c.restore();
}
// cada uno en su cojín, con su nombre debajo: entra deslizándose desde su lado y luego respira despacito
function ppCortFigura(c, id, nombre, x, lado, a, t) {
  c.save(); c.globalAlpha = a; c.translate(x + lado * (1 - a) * 320, 0);
  c.fillStyle = '#ffb3d9'; c.beginPath(); c.ellipse(0, 366, 95, 26, 0, 0, Math.PI * 2); c.fill();
  const g = c.createRadialGradient(0, 356, 10, 0, 360, 95); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffd6ea');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 360, 95, 26, 0, 0, Math.PI * 2); c.fill();
  ppSlimeRepuestoOImagen(c, id, 0, 272 + Math.sin(t * 2.4 + lado) * 4, 78, t, 1);
  c.fillStyle = '#fff'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 4; c.beginPath(); c.roundRect(-95, 394, 190, 40, 20); c.fill(); c.stroke();
  ppTexto(c, nombre, 0, 415, 30, '#2a1a3a', 'center', '#fff');
  c.restore();
}
// cada panel entra desde su lado con la entrada de su perfil (PP_ADORNOS.entrada: normal, de un salto, girando o en una nube; nodo n8);
// el de la derecha respira un poco desfasado
const PP_CORT_PANEL = Object.freeze({ y: 172, w: 232, h: 290, x: Object.freeze([16, 292]) });
function ppCortPanel(c, p, lado, a, t) {
  if (a <= 0.01 || !p) return;
  const { y, w, h } = PP_CORT_PANEL, x = PP_CORT_PANEL.x[lado < 0 ? 0 : 1], e = PP_ADORNOS.entrada(p.perfil.entrada, a);
  c.save(); c.globalAlpha = Math.min(1, a * 1.6);
  c.translate(x + w / 2 + lado * e.dx, y + h / 2 + e.dy); c.rotate(lado * e.giro); c.scale(e.escala, e.escala);
  if (p.perfil.entrada === 'nube') ppCortNube(c, w, h, a);
  if (p.perfil.entrada === 'giro') ppCortEntradaImg(c, 'en-estrellitas', 0, 0, w * 1.25, 1 - a);   // la estela mientras gira
  ppPerfilPanel(c, p.perfil, p.cat, p.nombre, -w / 2, -h / 2, w, h, t + (lado > 0 ? 1.3 : 0));
  if (p.perfil.entrada === 'salto') ppCortEntradaImg(c, 'en-polvo', 0, h / 2, w * 0.8, Math.max(0, 1 - Math.abs(a - 0.9) * 10));   // el polvo al caer
  c.restore();
}
// un dibujo de Yoshi de la entrada (js/comun/coleccion/perfil-catalogo.js) con su transparencia propia, no la del panel (que aún está apareciendo al
// empezar y dejaría la nube casi invisible); nada si aún no ha llegado
function ppCortEntradaImg(c, k, x, y, lado, alfa) {
  if (alfa <= 0.01 || !PP_IMG[k]) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); ppDibujaEn(c, k, x, y, lado, true); c.restore();
}
// la nube que trae el panel en la entrada «En una nube»: se deshace al llegar (la de Yoshi; si no ha llegado, tres círculos)
function ppCortNube(c, w, h, a) {
  if (PP_IMG['en-nube']) { ppCortEntradaImg(c, 'en-nube', 0, h / 2 + 4, w * 1.3, Math.max(0, 1 - a * a) * 0.95); return; }
  c.save(); c.globalAlpha = Math.max(0, 1 - a * a) * 0.95; c.fillStyle = '#fff'; c.strokeStyle = '#9fdcff'; c.lineWidth = 4;
  for (const [x, r] of [[-0.32, 0.2], [0, 0.27], [0.32, 0.2]]) { c.beginPath(); c.arc(x * w, h / 2 + 4, r * w, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.restore();
}
function ppCortVs(c, escala, y = 262) {
  if (escala <= 0.01) return;
  c.save(); c.translate(270, y); c.scale(escala, escala);
  ppCortBurbuja(c, 'b-rosa-arriba', 0, 0, 112);
  ppTexto(c, 'VS', 0, 2, 58, '#fff', 'center', PP_CORT_ROSA);
  c.restore();
}
function ppCortFlotantes(c, a, t) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a * 0.95;
  PP_CORT_FLOTA.forEach((f, i) => ppCortBurbuja(c, f.k, f.x, f.y + Math.sin(t * 1.6 + i * 2) * 6, f.l));
  c.restore();
}
function ppCortFila(c, p, num, y, a) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.translate((1 - a) * 60, 0);
  c.fillStyle = p.color; c.beginPath(); c.arc(82, y, 22, 0, Math.PI * 2); c.fill();
  ppTexto(c, String(num), 82, y + 1, 34, '#fff', 'center', p.color);
  p.burbujas.forEach((k, i) => ppCortBurbuja(c, k, 133 + i * 31, y, 31));
  c.font = `600 ${Math.round(30 * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, tr(p.texto), 470 - 228);
  lineas.forEach((l, i) => ppTexto(c, l, 228, y + (i - (lineas.length - 1) / 2) * 27, 30, '#2a1a3a', 'left', '#fff8fc'));
  c.restore();
}
// dónde empieza la tarjeta «Así se gana» (alto lógico H) y lo que mide; ¡A JUGAR! va justo debajo (js/principal.js, tarea #269)
const PP_CORT_TARJETA_ALTO = 340;
const ppCortTarjetaY = H => Math.max(470, Math.round(H * 0.49));
// la tarjeta «Así se gana» con las tres filas, que van entrando una a una
function ppCortTarjeta(c, y, f, t) {
  if (f.figuras <= 0.01) return;
  c.save(); c.globalAlpha = f.figuras; c.translate(0, (1 - f.figuras) * 80);
  ppCortCaja(c, 34, y, 472, PP_CORT_TARJETA_ALTO, 30, '#fff8fc', '#ff9ccf', 'rgba(196,58,132,0.3)');
  ppTexto(c, tr('Así se gana'), 270, y + 48, 38, '#e0468f', 'center', '#fff');
  c.restore();
  if (PP_CORT.regla) { ppDcPintaTarjeta(c, y, f, t); return; }   // los duelos nuevos: tres mini tableros y la barra (js/comun/nim/duelo-cruz-vs.js)
  PP_CORT_PASOS.forEach((p, i) => ppCortFila(c, p, i + 1, y + 118 + i * 86, f.pasos[i] * f.figuras));
}
function ppPintaCortinilla(c, t) {
  if (!PP_CORT.activa) return;
  const f = PP_CORTINILLA.fotograma(PP_CORT.t, PP_CORT.salida), H = PP_V.H;
  c.fillStyle = `rgba(255,232,243,${0.93 * f.panel})`; c.fillRect(0, 0, 540, H);   // el velo rosa: el fondo del mundo se intuye detrás
  ppCortFlotantes(c, f.figuras, t);
  ppCortCinta(c, f.etiqueta);
  if (PP_CORT.yo) {   // el VS con perfiles (tarea #41): un panel por jugador y el VS entre los dos
    ppCortPanel(c, PP_CORT.yo, -1, f.figuras, t); ppCortPanel(c, PP_CORT.otro, 1, f.figuras, t);
    ppCortVs(c, f.vs, PP_CORT_PANEL.y + PP_CORT_PANEL.h / 2);
  } else {
    ppCortFigura(c, 'lola', tr('Tú'), 125, -1, f.figuras, t);
    ppCortFigura(c, PP_CORT.rival, tr(ppSlimeDe(PP_CORT.rival).nombre), 415, 1, f.figuras, t);
    ppCortVs(c, f.vs);
  }
  ppCortTarjeta(c, ppCortTarjetaY(H), f, t);
}

;
// Fans of Pop · «ASÍ SE GANA» DE LOS DUELOS NUEVOS (dibujo; tarea 486, Pepins 02-12-2026: «el más visual, con los dibujos de los pops»):
// en la cortinilla de un duelo con regla (js/comun/dibujo/pintar-cortinilla.js) la tarjeta lleva tres mini tableros que enseñan la jugada de esa regla
// (filas, tramo o cruz), el turno del rival y la última burbuja, y debajo la barra de estrellas. Solo dibuja; la regla viene de PP_CORT.regla.
'use strict';
// los tres pasos de cada regla: el texto de la jugada y el dibujo (celdas del 3x3 que se marcan, cuáles se hunden y cómo se mueve el dedo)
const PP_DC_VS = Object.freeze({
  filas: { texto: 'Haz pop en las que quieras de una fila', marca: [3, 4], linea: null, resto: 'Pulsa ¡LISTO! y le toca a tu rival', hundidas: [3, 4, 5] },
  tramo: { texto: 'Desliza por burbujas seguidas', marca: [3, 4, 5], linea: [3, 5], resto: 'Suelta y juega el rival', hundidas: [3, 4, 5] },
  cruz: { texto: 'Haz pop en las que quieras de una fila o columna', marca: [1, 7], linea: null, resto: 'Pulsa ¡LISTO! y le toca a tu rival', hundidas: [1, 4, 7] },
});
const PP_DC_COLS = Object.freeze(['#ff8a2a', '#4aa8f0', '#ff6eb5']);
const PP_DC_TABLERO = 100;   // lado del mini tablero, en píxeles lógicos
// un mini tablero 3x3 con su marco de color; `celdas` dice cómo se pinta cada una: 'arriba', 'marca', 'hundida' o 'ultima'
function ppDcMini(c, x, y, borde, celdas, t, linea) {
  const L = PP_DC_TABLERO, s = L / 3;
  c.save(); c.translate(x - L / 2, y);
  c.fillStyle = '#fff'; c.strokeStyle = borde; c.lineWidth = 4; c.beginPath(); c.roundRect(0, 0, L, L, 14); c.fill(); c.stroke();
  celdas.forEach((k, i) => {
    const cx = (i % 3 + 0.5) * s, cy = (Math.floor(i / 3) + 0.5) * s, pulso = 1 + Math.sin(t * 6) * 0.06;
    c.beginPath(); c.arc(cx, cy, s * 0.36 * (k === 'marca' || k === 'ultima' ? pulso : 1), 0, Math.PI * 2);
    c.fillStyle = k === 'hundida' ? '#dcd3da' : k === 'marca' ? '#ffd64a' : k === 'ultima' ? '#ff6eb5' : borde; c.fill();
    if (k === 'marca' || k === 'ultima') { c.lineWidth = 3; c.strokeStyle = k === 'marca' ? '#ff8a2a' : '#c43a84'; c.stroke(); }
  });
  if (linea) ppDcDedo(c, linea, s, t);
  c.restore();
}
// el dedo que desliza de la primera a la última celda de la línea, una y otra vez
function ppDcDedo(c, [a, b], s, t) {
  const k = (t * 0.8) % 1, x0 = (a % 3 + 0.5) * s, x1 = (b % 3 + 0.5) * s, y = (Math.floor(a / 3) + 0.5) * s, x = x0 + (x1 - x0) * k;
  c.strokeStyle = 'rgba(42,26,58,0.6)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x, y); c.stroke();
  c.fillStyle = 'rgba(42,26,58,0.75)'; c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
}
// las celdas de cada mini tablero de la regla
function ppDcCeldas(v, paso) {
  const base = Array(9).fill('arriba');
  if (paso === 0) v.marca.forEach(i => { base[i] = 'marca'; });
  else if (paso === 1) v.hundidas.forEach(i => { base[i] = 'hundida'; });
  else { base.fill('hundida'); base[4] = 'ultima'; }
  return base;
}
// un paso: su mini tablero, su número y su frase
function ppDcPaso(c, v, paso, cx, y, a, t) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 30);
  ppDcMini(c, cx, y, PP_DC_COLS[paso], ppDcCeldas(v, paso), t, paso === 0 ? v.linea : null);
  c.fillStyle = PP_DC_COLS[paso]; c.beginPath(); c.arc(cx, y + PP_DC_TABLERO + 18, 15, 0, Math.PI * 2); c.fill();
  ppTexto(c, String(paso + 1), cx, y + PP_DC_TABLERO + 19, 24, '#fff', 'center', PP_DC_COLS[paso]);
  c.font = `600 ${Math.round(21 * PP_LETRA)}px ${PP_FUENTE}`;
  const texto = [v.texto, v.resto, 'Quien haga pop en la última, pierde'][paso], lineas = ppEnvuelve(c, tr(texto), 138);
  lineas.forEach((l, i) => ppTexto(c, l, cx, y + PP_DC_TABLERO + 46 + i * 21, 21, '#2a1a3a', 'center', '#fff8fc'));
  c.restore();
}
// la franja de abajo: las tres estrellas, la barra y lo que significa
function ppDcFranja(c, y, a) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a;
  c.fillStyle = '#ffe3a8'; c.beginPath(); c.roundRect(50, y, 440, 46, 16); c.fill();
  for (let k = 0; k < 3; k++) ppEstrella(c, 78 + k * 30, y + 17, 26, true);
  ppDcPintaCapsula(c, 62, y + 31, 88, 12, 70);   // la misma cápsula de la barra (js/comun/nim/duelo-cruz-pinta.js)
  c.font = `600 ${Math.round(18 * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, tr('La barra baja solo en tu turno. ¡Piensa rápido!'), 320);
  lineas.forEach((l, i) => ppTexto(c, l, 168, y + 23 + (i - (lineas.length - 1) / 2) * 19, 18, '#7a4a1a', 'left', '#fff8fc'));
  c.restore();
}
// la tarjeta entera, con los pasos entrando uno a uno (f: el fotograma de js/comun/dibujo/cortinilla.js)
function ppDcPintaTarjeta(c, y, f, t) {
  const v = PP_DC_VS[PP_CORT.regla] || PP_DC_VS.filas;
  [118, 270, 422].forEach((cx, i) => ppDcPaso(c, v, i, cx, y + 66, f.pasos[i] * f.figuras, t));
  ppDcFranja(c, y + 284, f.pasos[2] * f.figuras);
}

;
// Fans of Pop · el DIBUJO DE REPUESTO de las piezas de aspa de la región 2 (tarea #152, nodo B2), por código, (todas solo sirven de repuesto: la grande, la larga y la normal las dibujó Yoshi, tarea 575; la camaleona y el hielo, tarea 799) hasta que Yoshi dibuje las
// suyas (i-aspa-grande, i-aspa-larga, i-camaleon: B7). Cada una se reconoce de un vistazo: el aspa de hielo lleva escarcha, la grande
// lleva dos puntos por brazo, la larga cruza toda la burbuja con flechas y la camaleón enseña su cara de ahora: una equis verde (aspa) o
// una cruz naranja (cruz) con su ojito. Lo llama ppEspecial (js/comun/dibujo/bandeja.js) con el tipo de burbuja `e` (PP_ESP, de 6 a 11).
'use strict';
// un trazo con borde oscuro y relleno claro desde el centro hasta cada punta `puntas` (pares [dx, dy] en unidades de r)
function ppTrazoAspa(c, x, y, r, puntas, color, ancho) {
  c.lineCap = 'round';
  for (const [w, col] of [[r * (ancho + 0.14), '#4a2b2f'], [r * ancho, color]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (const [dx, dy] of puntas) { c.moveTo(x, y); c.lineTo(x + dx * r, y + dy * r); }
    c.stroke();
  }
}
const ppPuntaDe = (k, s) => [[-k, -k], [k, -k], [-k, k], [k, k]].map(([a, b]) => [a * s, b * s]);
function ppPunto(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
// el aspa grande: la equis más larga, con un punto a 1 casilla y otro a 2 de cada esquina
function ppDibujaAspaGrande(c, x, y, r) {
  if (PP_IMG['i-aspa-grande']) { ppDibujaEn(c, 'i-aspa-grande', x, y, r * 2, true); return; }   // el dibujo de Yoshi (tarea 575); si no ha llegado, el de código
  ppTrazoAspa(c, x, y, r, ppPuntaDe(0.58, 1), '#ffffff', 0.18);
  for (const [dx, dy] of ppPuntaDe(1, 1)) { ppPunto(c, x + dx * r * 0.28, y + dy * r * 0.28, r * 0.1, '#f7c531'); ppPunto(c, x + dx * r * 0.58, y + dy * r * 0.58, r * 0.12, '#ff6f91'); }
}
// el aspa larga: dos diagonales de borde a borde con una punta de flecha en cada extremo
function ppDibujaAspaLarga(c, x, y, r) {
  if (PP_IMG['i-aspa-larga']) { ppDibujaEn(c, 'i-aspa-larga', x, y, r * 2.2, true); return; }   // el dibujo de Yoshi (tarea 575); si no ha llegado, el de código
  ppTrazoAspa(c, x, y, r, ppPuntaDe(0.66, 1), '#ffffff', 0.16);
  for (const [dx, dy] of ppPuntaDe(1, 1)) {
    const px = x + dx * r * 0.66, py = y + dy * r * 0.66;
    ppPunto(c, px, py, r * 0.15, '#45a9f0');
    ppPunto(c, x + dx * r * 0.36, y + dy * r * 0.36, r * 0.07, '#3fc79a');
  }
}
// la escarcha del aspa de hielo (la del hielo de la Heladería, más suave) y encima su equis
function ppDibujaAspaHielo(c, x, y, r) {
  if (PP_IMG['i-aspa-hielo']) { ppDibujaEn(c, 'i-aspa-hielo', x, y, r * 2.1, true); return; }   // el dibujo de Yoshi (tarea 799); si no ha llegado, el de código
  c.globalAlpha = 0.5; c.fillStyle = '#d8f4ff'; c.beginPath(); c.arc(x, y, r * 0.98, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = '#8fd8ff'; c.stroke();
  ppDibujaAspa(c, x, y, r);
}
// la camaleona: su cara de ahora (equis verde si es aspa, cruz naranja si es cruz) y un ojito que mira al lado del que va a cambiar
function ppDibujaCamaleon(c, x, y, r, esCruz) {
  if (PP_IMG['i-camaleon']) {   // el dibujo de Yoshi (tarea 799): la camaleona con su equis; la cara de cruz es el mismo dibujo girado 45 grados
    c.save(); c.translate(x, y); if (esCruz) c.rotate(Math.PI / 4); ppDibujaEn(c, 'i-camaleon', 0, 0, r * 2.2, true); c.restore(); return;
  }
  const puntas = esCruz ? [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]] : ppPuntaDe(0.42, 1);
  ppTrazoAspa(c, x, y, r, puntas, esCruz ? '#ff9f43' : '#3fc79a', 0.22);
  ppPunto(c, x, y, r * 0.2, '#ffffff'); ppPunto(c, x + (esCruz ? -1 : 1) * r * 0.05, y, r * 0.09, '#1a1030');
}
// el que llama es ppEspecial: `e` el tipo de la burbuja (PP_ESP); `miel`: la camaleona tiene miel (T.miel)
function ppDibujaAspas(c, x, y, r, e, miel) {
  if (e === PP_ESP.aspaHielo) ppDibujaAspaHielo(c, x, y, r);
  else if (e === PP_ESP.aspaGrande) ppDibujaAspaGrande(c, x, y, r);
  else if (e === PP_ESP.aspaLarga) ppDibujaAspaLarga(c, x, y, r);
  else if (e === PP_ESP.camaleon || e === PP_ESP.camaleonCruz) ppDibujaCamaleon(c, x, y, r, e === PP_ESP.camaleonCruz);
  else ppDibujaAspa(c, x, y, r);
  if (miel) { ppPunto(c, x, y + r * 0.5, r * 0.3, '#e8a317'); ppPunto(c, x - r * 0.08, y + r * 0.42, r * 0.09, '#fff1b0'); }   // la gotita de miel de la Copita de Ambrosía
}

;
// Fans of Pop · el DIBUJO del truco TÚNEL y de la MONEDA PÍXEL de la región 3 (tarea 614), por código y a cuadritos, hasta que llegue el arte
// en píxeles (tarea 615). Tres cosas: la MARQUITA en cada extremo de una fila o columna con túnel, la MONEDA encima de su burbuja y los AVISOS
// de cada toque: el «+1» de la moneda y, con zoom, la
// FLECHITA en el borde de la ventana cuando revienta una burbuja que no se ve. Las reglas del túnel, en js/comun/mundos/regiones/tunel.js.
// Lo llaman ppPintaTablero (js/comun/dibujo/pintar.js), ppEspecial (bandeja.js) y ppFxToque (efectos.js).
'use strict';
const PP_TUNEL_DIBUJO = (() => {
  const est = { avisos: [] };   // avisos: { x, y, dx, dy, t0 } la flechita del borde
  const OSCURO = '#17456b', VIDA = 0.9;
  const cuadro = (c, x, y, s, col) => { c.fillStyle = col; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.ceil(s), Math.ceil(s)); };
  // una flechita a cuadritos que mira hacia (dx, dy): tres escalones
  function flecha(c, x, y, dx, dy, s, col) {
    for (let k = 0; k < 3; k++) for (let j = -k; j <= k; j++) cuadro(c, x - dx * (k - 1) * s + dy * j * s, y - dy * (k - 1) * s + dx * j * s, s, col);
  }
  // la marquita (Pepins eligió la tubería el 07-12-2026): la boca de una tubería verde a cuadritos, pegada al borde. `luz` (0 a 1): brilla
  // porque algo acaba de pasar por el túnel (tarea 724)
  function tubo(c, x, y, dx, r, luz = 0) {
    const a = r * 1.3, g = r * 0.42, w = dx ? g : a, h = dx ? a : g;
    c.fillStyle = OSCURO; c.fillRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4);
    c.fillStyle = luz > 0 ? '#9dffb8' : '#3fd66b'; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = '#b8ffcf'; c.fillRect(x - w / 2, y - h / 2, dx ? w * 0.3 : w, dx ? h : h * 0.3);
    if (luz > 0) { c.save(); c.globalAlpha = luz * 0.7; c.fillStyle = '#ffffff'; c.fillRect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8); c.restore(); }
  }
  // las bocas de la tubería de la fila (o columna) `k`: { i, porFila, lado, x, y, dx, r } por cada extremo que se ve
  function bocasLinea(T, g, r, k, porFila, fuera) {
    const ex = ppExtremos(T.n, T.mask, k, porFila);
    if (!ex || !(T.mask[ex[0]] & (porFila ? PP_TUNEL.fila : PP_TUNEL.columna))) return;
    const d = g.celda * 0.68 - r * 0.15, b = ppGeomBase(T.n), m = g.celda * 0.8;
    ex.forEach((i, lado) => {
      const [cx, cy] = ppCentro(g, i), s = lado ? 1 : -1, x = cx + (porFila ? s * d : 0), y = cy + (porFila ? 0 : s * d);
      if (x < b.x - m || y < b.y - m || x > b.x + b.lado + m || y > b.y + b.lado + m) return;   // con zoom, la marquita de lo que no se ve no se pinta
      fuera.push({ i, porFila, lado, x, y, dx: porFila ? s : 0, r: Math.max(r, 12) });
    });
  }
  // todas las bocas a la vista del tablero T (también para tocarlas, js/comun/dibujo/tablero-vida.js)
  function bocas(T) {
    if (!T || !T.mask || T.nim || !T.mask.some(v => v > 1)) return [];
    const g = ppGeom(T.n), r = g.celda * 0.4, v = [];
    for (let k = 0; k < T.n; k++) { bocasLinea(T, g, r, k, true, v); bocasLinea(T, g, r, k, false, v); }
    return v;
  }
  // las marquitas: una fuera de cada extremo de cada fila (bit PP_TUNEL.fila) o columna (PP_TUNEL.columna) con túnel; las que acaban de
  // usarse brillan y tiemblan (PP_TABLERO_VIDA)
  function marcas(c, T, g, r, t) {
    if (!T.mask || T.nim || !T.mask.some(v => v > 1)) return;
    c.save(); c.imageSmoothingEnabled = false;
    const v = [];
    for (let k = 0; k < T.n; k++) { bocasLinea(T, g, r, k, true, v); bocasLinea(T, g, r, k, false, v); }
    for (const o of v) {
      const e = PP_TABLERO_VIDA.boca(o.i, o.porFila, t), mueve = e.tiembla ? Math.round(Math.sin(t * 60) * 3) : 0;
      tubo(c, o.x + (o.porFila ? 0 : mueve), o.y + (o.porFila ? mueve : 0), o.dx, o.r, e.luz);
    }
    c.restore();
  }
  // la moneda píxel: un disco dorado a cuadritos con su brillo, que late
  const MONEDA = ['.####.', '######', '##oo##', '##oo##', '######', '.####.'];
  function moneda(c, x, y, r, t) {
    const s = r * 0.22 * (1 + Math.sin(t * 4) * 0.05), x0 = x - s * 2.5, y0 = y - s * 2.5;
    c.save(); c.imageSmoothingEnabled = false;
    cuadro(c, x, y, s * 6.9, '#7a4a12');
    MONEDA.forEach((fila, j) => [...fila].forEach((ch, i) => { if (ch !== '.') cuadro(c, x0 + i * s, y0 + j * s, s * 1.04, ch === 'o' ? '#fff3a8' : '#ffc928'); }));
    c.restore();
  }
  // tras un toque: el «+1» de cada moneda y, con zoom, una flechita en el borde por cada pop que queda fuera de la ventana
  function toque(T, i, r) {
    const g = ppGeom(T.n);
    PP_TABLERO_VIDA.tunel(T, i, r);   // la tubería por la que ha pasado el pop brilla (tarea 724)
    for (const j of r.pops) if (T.esp && T.esp[j] === PP_ESP.moneda) { const [x, y] = ppCentro(g, j); ppFlota(tr('+1 toque'), x, y - 20, '#e09a00'); }
    if (!PP_ZOOM.activo(T.n)) return;
    const b = ppGeomBase(T.n), vistos = new Set();
    for (const j of r.pops) {
      const [x, y] = ppCentro(g, j), dx = x < b.x ? -1 : x > b.x + b.lado ? 1 : 0, dy = y < b.y ? -1 : y > b.y + b.lado ? 1 : 0;
      if ((!dx && !dy) || vistos.has(dx + ',' + dy)) continue;
      vistos.add(dx + ',' + dy);
      est.avisos.push({ x: Math.min(b.x + b.lado - 14, Math.max(b.x + 14, x)), y: Math.min(b.y + b.lado - 14, Math.max(b.y + 14, y)), dx, dy, t0: null });
    }
  }
  // las flechitas del borde (fuera del recorte del zoom): salen, laten y se van
  function avisos(c, t) {
    for (const a of est.avisos) if (a.t0 === null) a.t0 = t;
    est.avisos = est.avisos.filter(a => t - a.t0 < VIDA);
    c.save(); c.imageSmoothingEnabled = false;
    for (const a of est.avisos) {
      const k = (t - a.t0) / VIDA, sale = Math.sin(k * Math.PI * 3) * 4;
      c.globalAlpha = k < 0.75 ? 1 : (1 - k) * 4;
      flecha(c, a.x + a.dx * sale, a.y + a.dy * sale, a.dx, a.dy, 7.5, OSCURO);
      flecha(c, a.x + a.dx * sale, a.y + a.dy * sale, a.dx, a.dy, 6, '#ffd400');
    }
    c.restore();
  }
  return Object.freeze({ marcas, bocas, moneda, toque, avisos });
})();

;
// Fans of Pop · el DIBUJO de la región 4 «Espacio Profundo» (tarea 745): los AGUJEROS NEGROS GEMELOS (dibujos de Yoshi i-agujero-rosa e i-agujero-menta,
// elegidos por Pepins el 09-12-2026) en sus casillas sin burbuja, girando despacio; y los AVISOS de cada toque: el aro del PLANETA que se abre a dos
// casillas y el destello de los dos agujeros cuando la cruz pasa por ellos. También el planeta fantasma, el de un planeta ya hundido (tarea 804). Las reglas, en js/comun/mundos/regiones/espacio.js.
// Lo llaman ppPintaTablero (pintar.js: agujeros, dentro del zoom; ondas, encima), ppFxToque (efectos.js: toque) y el salto de un compañero (partida.js: salto).
'use strict';
const PP_ESPACIO_DIBUJO = (() => {
  const est = { ondas: [] };   // { tipo: 'aro' | 'agujero' | 'onda' | 'portal', i, t0, rosa? } — ver toque y salto
  const VIDA = 0.55, VIDA_SALTO = 0.85;
  const vida = o => (o.tipo === 'onda' || o.tipo === 'portal' ? VIDA_SALTO : VIDA);
  // el PLANETA FANTASMA (tarea 804, Pepins 10-12-2026): el hueco de un planeta hundido guarda su poder (ppEfecto mira `esp`, no si sigue arriba),
  // así que se pinta transparente y latiendo despacio, para que se vea que tocarlo vuelve a hacer pop en su anillo
  function fantasma(c, x, y, r, i, t) {
    c.save(); c.globalAlpha = 0.38 + Math.sin(t * 2 + i) * 0.08;
    ppIconoEsp(c, 'i-planeta', x, y, r * 2.1, '#ffb36b');
    c.restore();
  }
  // los agujeros del tablero: el dibujo girando y latiendo un poco; si aún no ha llegado, un círculo oscuro con borde de su color. Y los planetas fantasma
  function agujeros(c, T, g, r, t) {
    if (!T.esp) return;
    for (let i = 0; i < T.esp.length; i++) {
      if (T.esp[i] === PP_ESP.planeta && !T.up[i] && (!T.mask || T.mask[i])) { const [x, y] = ppCentro(g, i); fantasma(c, x, y, r, i, t); continue; }
      if (!ppEsAgujero(T.esp[i])) continue;
      const [x, y] = ppCentro(g, i), rosa = T.esp[i] === PP_ESP.agujeroRosa, k = rosa ? 'i-agujero-rosa' : 'i-agujero-menta';
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.8 + i) * 0.12); c.scale(1 + Math.sin(t * 2.2 + i) * 0.03, 1 + Math.sin(t * 2.2 + i) * 0.03);
      if (PP_IMG[k]) ppDibujaEn(c, k, 0, 0, r * 2.7, true);
      else { c.beginPath(); c.arc(0, 0, r * 0.9, 0, Math.PI * 2); c.fillStyle = '#1d1840'; c.fill(); c.lineWidth = r * 0.25; c.strokeStyle = rosa ? '#ff9ccf' : '#7fe8d4'; c.stroke(); }
      c.restore();
    }
  }
  // tras el toque en i: el aro si era un planeta y el destello de los dos agujeros si la cruz ha pasado por ellos
  function toque(T, i, r) {
    if (!T.esp) return;
    const e = T.esp[i];
    if (e === PP_ESP.planeta) est.ondas.push({ tipo: 'aro', i, t0: null });
    if (e === 2 || e === PP_ESP.planeta || (e >= 4 && e <= PP_ESP.camaleonCruz)) return;   // solo la cruz de siempre pasa por los agujeros (ppEfecto, niveles.js)
    if (!ppSaltaAgujeros(T.n, T.mask, T.esp, i).some(j => r.pops.includes(j) || (r.subes || []).includes(j) || (r.grietas || []).includes(j))) return;
    for (let h = 0; h < T.esp.length; h++) if (ppEsAgujero(T.esp[h])) est.ondas.push({ tipo: 'agujero', i: h, t0: null });
  }
  // un COMPAÑERO cae en i (Pepins, 10-12-2026, tarea 747: «no se ve» lo que hacen): en un planeta, una onda rosa que se abre hasta su anillo;
  // pegado a un agujero, un portal de colores en ese agujero y en su gemelo, por donde sale la cruz
  function salto(T, i) {
    if (!T.esp || !T.mask) return;
    if (T.esp[i] === PP_ESP.planeta) { est.ondas.push({ tipo: 'onda', i, t0: null }); return; }
    if (!ppSaltaAgujeros(T.n, T.mask, T.esp, i).length) return;
    for (let h = 0; h < T.esp.length; h++) if (ppEsAgujero(T.esp[h])) est.ondas.push({ tipo: 'portal', i: h, t0: null, rosa: T.esp[h] === PP_ESP.agujeroRosa });
  }
  function pintaSalto(c, o, x, y, k, celda) {
    c.globalAlpha = Math.min(1, (1 - k) * 1.6);
    if (o.tipo === 'onda') {
      const r = celda * (0.6 + 2.2 * k);
      c.fillStyle = 'rgba(255, 110, 199, 0.28)'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.lineWidth = celda * 0.32; c.strokeStyle = '#ff6ec7'; c.stroke();
      c.lineWidth = celda * 0.12; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r * 0.86, 0, Math.PI * 2); c.stroke();
      return;
    }
    const rosa = o.rosa, r = celda * (0.7 + 1.1 * k);
    for (let a = 0; a < 3; a++) {
      c.lineWidth = celda * 0.18; c.strokeStyle = a === 1 ? '#ffffff' : rosa ? '#ff6ec7' : '#4fdcc0';
      c.beginPath(); c.arc(x, y, r * (1 - a * 0.25), k * 9 + a * 2, k * 9 + a * 2 + Math.PI * 1.4); c.stroke();
    }
  }
  // el aro del planeta: un cuadrado redondeado a dos casillas que se abre y se apaga; el destello: un círculo blanco que crece
  function ondas(c, T, t) {
    for (const o of est.ondas) if (o.t0 === null) o.t0 = t;
    est.ondas = est.ondas.filter(o => t - o.t0 < vida(o));
    if (!est.ondas.length || !T || !T.n) return;
    const g = ppGeom(T.n);
    c.save();
    for (const o of est.ondas) {
      const k = (t - o.t0) / vida(o), [x, y] = ppCentro(g, o.i);
      if (o.tipo === 'onda' || o.tipo === 'portal') { pintaSalto(c, o, x, y, k, g.celda); continue; }
      c.globalAlpha = 1 - k;
      if (o.tipo === 'aro') {
        const d = g.celda * (1.6 + 0.9 * k);
        c.lineWidth = g.celda * 0.28; c.strokeStyle = '#ffb36b'; c.beginPath(); c.roundRect(x - d, y - d, 2 * d, 2 * d, g.celda * 0.7); c.stroke();
      } else {
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, g.celda * (0.5 + 0.7 * k), 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }
  return Object.freeze({ agujeros, toque, salto, ondas });
})();

;
// Fans of Pop · BANDEJA: la silicona de los tableros con forma (Daniel, 30-10-2026): en vez
// de la bandeja cuadrada de Yoshi, el borde sigue la forma del tablero (concha, corazón, cucurucho…) y cada fila lleva su franja
// de color pastel, como el juguete de verdad. Se dibuja por código una vez por tablero y se guarda en un lienzo aparte.
// Con el estilo de un mundo que trae material (tarea #110: la Pastelería), la bandeja de siempre pasa a ser una galleta de mantequilla.
// Aquí va también lo que llevan encima las burbujas especiales de los mundos 3 a 6 (hielo, concha y cereza).
'use strict';
// LAS BANDEJAS BONITAS (Daniel, 30-10-2026, «cosas bonitas» con monedas): solo cambian el color de la silicona, no ayudan a ganar.
// `filas`: el color [tono, saturación, luz] de cada franja (se repiten). La arcoíris es la de siempre (gratis); la dorada solo
// la da el pase. Con una que no sea la arcoíris, también los tableros cuadrados usan esta bandeja dibujada.
const PP_BANDEJAS = [
  { id: 'arcoiris', nombre: 'Arcoíris', precio: 0, filas: null },
  { id: 'fresa', nombre: 'Fresa', precio: 300, filas: [[345, 85, 72], [330, 80, 80]] },
  { id: 'menta', nombre: 'Menta', precio: 300, filas: [[150, 60, 70], [170, 55, 78]] },
  { id: 'cielo', nombre: 'Cielo', precio: 400, filas: [[200, 85, 72], [215, 80, 80]] },
  { id: 'caramelo', nombre: 'Caramelo', precio: 500, filas: [[40, 95, 68], [25, 95, 72], [50, 95, 74]] },
  { id: 'lavanda', nombre: 'Lavanda', precio: 600, filas: [[270, 60, 76], [290, 55, 82]] },
  { id: 'chuche', nombre: 'Chuche', precio: 800, filas: [[345, 85, 72], [195, 85, 72], [52, 95, 70], [130, 65, 70]] },
  { id: 'dorada', nombre: 'Dorada', precio: null, filas: [[45, 95, 62], [40, 90, 72]] },   // solo con el pase
  // la del Pack Fundador (tarea 415, ADR 401): oro intenso con el reflejo de las de lujo; no se vende ni sale del pase: solo la da el Pack Fundador (`soloFundador`)
  { id: 'fundador', nombre: 'Fundador', precio: null, soloFundador: true, lujo: true, filas: [[43, 100, 52], [38, 100, 60], [48, 100, 66]] },
  // las de temporada: solo con el Pase dorado de su mes (js/comun/pase/pase-temas.js, tarea #165); en la tienda salen solo si la tienes
  { id: 'escarcha', nombre: 'Escarcha', precio: null, temporada: true, filas: [[200, 90, 82], [190, 70, 88]] },
  { id: 'corazones', nombre: 'Corazones', precio: null, temporada: true, filas: [[340, 90, 78], [350, 85, 84]] },
  { id: 'brote', nombre: 'Brote', precio: null, temporada: true, filas: [[120, 60, 74], [95, 70, 78]] },
  { id: 'charco', nombre: 'Charco', precio: null, temporada: true, filas: [[205, 85, 70], [185, 75, 78]] },
  { id: 'petalo', nombre: 'Pétalo', precio: null, temporada: true, filas: [[325, 90, 82], [55, 95, 80]] },
  { id: 'helado', nombre: 'Helado', precio: null, temporada: true, filas: [[48, 95, 80], [340, 85, 84], [160, 60, 80]] },
  { id: 'ola', nombre: 'Ola', precio: null, temporada: true, filas: [[175, 70, 68], [190, 80, 78]] },
  { id: 'farolillo', nombre: 'Farolillo', precio: null, temporada: true, filas: [[30, 95, 66], [5, 85, 72]] },
  { id: 'pupitre', nombre: 'Pupitre', precio: null, temporada: true, filas: [[45, 90, 72], [30, 60, 66]] },
  { id: 'hojas', nombre: 'Hojas', precio: null, temporada: true, filas: [[25, 85, 64], [40, 90, 70], [10, 75, 66]] },
  { id: 'calabaza', nombre: 'Calabaza', precio: null, temporada: true, filas: [[28, 95, 62], [100, 45, 60]] },
  { id: 'nieve', nombre: 'Nieve', precio: null, temporada: true, filas: [[0, 80, 66], [140, 55, 62], [200, 30, 92]] },
  // las DE LUJO (tarea #187): con euros, a precio fijo y sin azar; solo estética. `euros` es lo que se enseña y `producto`, el
  // producto de la tienda (precios finales como los packs, ADR 213; aún no existen en Play ni en el servidor). `lujo`: el reflejo nacarado.
  { id: 'nacar', nombre: 'Nácar', precio: null, euros: '1,99 €', producto: 'pop_bandeja_nacar', lujo: true, filas: [[20, 85, 90], [180, 60, 88], [340, 75, 90]] },
  { id: 'galaxia', nombre: 'Galaxia', precio: null, euros: '1,99 €', producto: 'pop_bandeja_galaxia', lujo: true, filas: [[220, 75, 42], [195, 85, 50], [230, 65, 34]] },
  { id: 'aurora', nombre: 'Aurora', precio: null, euros: '1,99 €', producto: 'pop_bandeja_aurora', lujo: true, filas: [[150, 70, 60], [175, 75, 62], [335, 80, 72]] },
];
const ppBandejaDe = id => PP_BANDEJAS.find(b => b.id === id) || PP_BANDEJAS[0];
const ppBandejaActual = () => ppBandejaDe(SAVE.bandeja || 'arcoiris');
const ppTieneBandeja = id => id === 'arcoiris' || !!(SAVE.bandejas && SAVE.bandejas[id]);
// el color de la franja y de la fila de la bandeja que llevas puesta
function ppColorFranja(y) { const B = ppBandejaActual(); const [h, s, l] = B.filas ? B.filas[y % B.filas.length] : PP_FILAS[y % PP_FILAS.length]; return `hsl(${h} ${s}% ${Math.min(94, l + (B.filas ? 0 : 20))}%)`; }
// una muestra pequeña en HTML (las franjas de colores)
function ppBandejaMuestra(id, px = 30) {
  const B = ppBandejaDe(id), f = B.filas || PP_FILAS.map(([h, s, l]) => [h, s, Math.min(94, l + 20)]);
  const reflejo = B.lujo ? `${PP_REFLEJO_CSS},` : '';
  return `<span class="pp-muestra" style="width:${px}px;height:${px}px;background:${reflejo}linear-gradient(${f.map(([h, s, l], k) => `hsl(${h} ${s}% ${l}%) ${k * 100 / f.length}% ${(k + 1) * 100 / f.length}%`).join(',')})"></span>`;
}
// el reflejo nacarado de las bandejas de lujo: unas franjas de luz en diagonal (en la muestra y sobre la silicona)
const PP_REFLEJO_CSS = 'linear-gradient(135deg,rgba(255,255,255,0) 30%,rgba(255,255,255,0.55) 45%,rgba(255,255,255,0) 60%)';
function ppBandejaReflejo(rl, g, m) {
  const W = g.lado + m * 2, luz = rl.createLinearGradient(-m, -m, g.lado + m, g.lado + m);
  for (const [k, a] of [[0, 0], [0.3, 0], [0.42, 0.45], [0.5, 0.15], [0.62, 0.4], [0.75, 0], [1, 0]]) luz.addColorStop(k, `rgba(255,255,255,${a})`);
  rl.fillStyle = luz; rl.fillRect(-m, -m, W, W);
}
// `material` (opcional, el del estilo del mundo: la galleta de la Pastelería) cambia la silicona de franjas por una pieza de galleta
// `relieve` (opcional, del estilo del mundo: el botón del Jardín) le da volumen de molde de silicona (js/comun/dibujo/bandeja-relieve.js)
function ppBandeja(c, T, g, material, relieve = false) {
  const clave = T.n + ':' + Array.from(T.mask).join('') + ':' + (PP_LISO ? 1 : 0) + ':' + (material ? 'material:' + material.relleno : ppBandejaActual().id) + (relieve ? ':relieve' : '');
  if (!T._bandeja || T._bandeja.clave !== clave) T._bandeja = { clave, cv: ppHazBandeja(T, g, material, relieve) };
  const m = 40;
  c.imageSmoothingEnabled = true; c.drawImage(T._bandeja.cv, g.x - m, g.y - m, g.lado + m * 2, g.lado + m * 2);
}
// un lienzo aparte del tamaño de la bandeja (con su margen m), a escala esc y con el origen en la esquina del tablero
function ppBandejaLienzo(g, m, esc) {
  const W = (g.lado + m * 2) * esc, cv = document.createElement('canvas'); cv.width = W; cv.height = W;
  const c = cv.getContext('2d'); c.scale(esc, esc); c.translate(m, m); return [cv, c];
}
// la mancha que sigue la forma: un círculo por burbuja y un puente entre vecinas (y el hueco entre cuatro), del radio r
function ppBandejaMancha(c, T, cs, r, color) {
  const n = T.n; c.fillStyle = color;
  for (let i = 0; i < n * n; i++) {
    if (!T.mask[i]) continue;
    const x = (i % n) * cs + cs / 2, y = Math.floor(i / n) * cs + cs / 2, der = i % n < n - 1 && T.mask[i + 1], aba = i + n < n * n && T.mask[i + n];
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (der) c.fillRect(x, y - r, cs, r * 2);
    if (aba) c.fillRect(x - r, y, r * 2, cs);
    if (der && aba && T.mask[i + n + 1]) c.fillRect(x, y, cs, cs);
  }
}
function ppHazBandeja(T, g, material, relieve = false) {
  const m = 40, esc = 2, cs = g.celda;
  const [cv, c] = ppBandejaLienzo(g, m, esc);
  c.save(); c.translate(0, 7);   // sombra (semitransparente)
  if (material) { c.globalAlpha = 0.4; ppBandejaMancha(c, T, cs, cs * 0.68, material.sombra); } else ppBandejaMancha(c, T, cs, cs * 0.68, 'rgba(122,58,122,0.35)');
  c.restore();
  ppBandejaMancha(c, T, cs, cs * 0.68, material ? material.borde : '#7a4a8a');   // borde
  if (relieve) ppBandejaCanto(c, T, cs);   // el canto del molde: grueso por abajo y con luz por arriba
  // el relleno, recortado a la forma con una máscara: la franja de cada fila o la pieza de galleta
  const [mascara, mk] = ppBandejaLienzo(g, m, esc); ppBandejaMancha(mk, T, cs, cs * 0.6, '#000');
  const [relleno, rl] = ppBandejaLienzo(g, m, esc);
  if (material) ppBandejaGalleta(rl, T, g, m, material); else ppBandejaFranjas(rl, T, g, m);
  if (!material && ppBandejaActual().lujo) ppBandejaReflejo(rl, g, m);   // el nacarado de las de lujo
  const luz = rl.createLinearGradient(0, -m, 0, g.lado / 2); luz.addColorStop(0, 'rgba(255,255,255,0.35)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
  rl.fillStyle = luz; rl.fillRect(-m, -m, g.lado + m * 2, g.lado / 2 + m);   // brillo arriba
  rl.setTransform(1, 0, 0, 1, 0, 0); rl.globalCompositeOperation = 'destination-in'; rl.drawImage(mascara, 0, 0);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(relleno, 0, 0); c.restore();
  if (relieve) ppBandejaAsientos(c, T, cs);   // el asiento hundido de cada botón
  return cv;
}
// la silicona de siempre: la franja de cada fila (el tono de sus burbujas, más claro) con una rayita entre franjas, como el molde
function ppBandejaFranjas(fr, T, g, m, colorDe = ppColorFranja) {
  const n = T.n, cs = g.celda;
  for (let y = 0; y < n; y++) {
    const y0 = y ? y * cs : -m, y1 = y === n - 1 ? g.lado + m : (y + 1) * cs;
    fr.fillStyle = colorDe(y); fr.fillRect(-m, y0, g.lado + m * 2, y1 - y0);
    if (y) { fr.fillStyle = 'rgba(122,74,138,0.25)'; fr.fillRect(-m, y * cs - 1, g.lado + m * 2, 2); }
  }
}
// la galleta de mantequilla: una sola pieza del color del material, un poco más tostada hacia el borde, y una fila de puntitos
// horneados siguiendo el borde por dentro (en cada lado de una burbuja que no tiene vecina)
function ppBandejaGalleta(gl, T, g, m, material) {
  const cs = g.celda;
  gl.fillStyle = material.relleno; gl.fillRect(-m, -m, g.lado + m * 2, g.lado + m * 2);
  gl.save(); gl.globalAlpha = 0.18; ppBandejaMancha(gl, T, cs, cs * 0.6, material.borde); gl.globalAlpha = 1;
  ppBandejaMancha(gl, T, cs, cs * 0.5, material.relleno); gl.restore();   // el tostado: el borde de la pieza, algo más oscuro
  for (let i = 0; i < T.n * T.n; i++) if (T.mask[i]) ppBandejaPuntitos(gl, T, i, cs, material);
}
// los puntitos de un lado de la burbuja i sin vecina (o en el borde del tablero): tres por lado, hundidos (oscuro con un brillo debajo)
function ppBandejaPuntitos(gl, T, i, cs, material) {
  const n = T.n, x = (i % n), y = Math.floor(i / n), cx = x * cs + cs / 2, cy = y * cs + cs / 2, d = cs * 0.5, rp = Math.max(1.5, cs * 0.035);
  const lados = [[0, -1, y > 0], [0, 1, y < n - 1], [-1, 0, x > 0], [1, 0, x < n - 1]];
  for (const [dx, dy, dentro] of lados) {
    if (dentro && T.mask[i + dx + dy * n]) continue;   // tiene vecina: ese lado no es borde
    for (const k of [-1, 0, 1]) {
      const px = cx + dx * d + (dy ? k * cs / 3 : 0), py = cy + dy * d + (dx ? k * cs / 3 : 0);
      gl.fillStyle = material.adorno; gl.beginPath(); gl.arc(px, py + rp * 0.6, rp, 0, Math.PI * 2); gl.fill();
      gl.fillStyle = material.borde; gl.globalAlpha = 0.6; gl.beginPath(); gl.arc(px, py, rp, 0, Math.PI * 2); gl.fill(); gl.globalAlpha = 1;
    }
  }
}
// lo que llevan encima las burbujas especiales de los mundos 3 a 6 (Yoshi: i-copo, i-concha, i-cereza; si aún no están, un
// repuesto dibujado): HIELO = escarcha azul con un copo; CONCHA = una concha; TRIPLE = una cereza sobre la nata
// cómo se ve lo de encima de una burbuja: 'arriba' (entera), 'aplastada' (una especial hundida sigue siendo especial: si la tocas otra vez hace
// su efecto, así que enseña su icono en oscuro; tarea 842) o null (nada: una normal, o una triple ya hundida)
const PP_ESPECIAL_APLASTADA = 0.45;   // lo que se ve del icono de una especial hundida
function ppEspecialVista(up, e) {
  if (up) return up === 3 || e ? 'arriba' : null;
  return e ? 'aplastada' : null;
}
function ppEspecial(c, cx, cy, r, i, T, t) {
  const [, , h] = ppAnim(i, T.up[i]), y = cy - 4 * h, e = T.esp ? T.esp[i] : 0, hundida = ppEspecialVista(T.up[i], e) === 'aplastada';
  c.save();
  if (hundida) c.globalAlpha = PP_ESPECIAL_APLASTADA;
  if (e === 1 && hundida) ppIconoEsp(c, 'i-copo', cx, y, r * 1.05, '#bfe9ff');   // el hielo hundido: solo el copo, sin la escarcha
  else if (e === 1) {
    c.globalAlpha = 0.5; c.fillStyle = '#d8f4ff'; c.beginPath(); c.arc(cx, y, r * 0.98, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = '#8fd8ff'; c.stroke();
    for (let k = 0; k < 3; k++) { const a = t * 1.5 + k * 2.1; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, 3, 0, Math.PI * 2); c.fill(); }
    ppIconoEsp(c, 'i-copo', cx, y, r * 1.05, '#bfe9ff');
  } else if (e === 2) ppIconoEsp(c, 'i-concha', cx, y + r * 0.05, r * 1.25, '#ffc9a8');
  else if (e === 3) ppIconoEsp(c, 'i-cohete', cx, y, r * 1.15, '#ff9ccf');     // cohete: su fila
  else if (e === 4) ppIconoEsp(c, 'i-burbujas', cx, y, r * 1.15, '#bfe9ff');   // burbujeante: un 3x3
  else if (e === 5) ppIconoEsp(c, 'i-petalo', cx, y, r * 1.15, '#ffc4e6');     // pétalo: su columna
  else if (e === PP_ESP.moneda) PP_TUNEL_DIBUJO.moneda(c, cx, y, r, t);   // la moneda píxel de la región 3 (js/comun/dibujo/tunel-dibujo.js)
  else if (e === PP_ESP.planeta) ppIconoEsp(c, 'i-planeta', cx, y, r * 2.1, '#ffb36b');   // el planeta con anillo de la región 4 (regiones/espacio.js)
  else if (e >= 6) ppDibujaAspas(c, cx, y, r, e, !!(T.miel && T.miel.has(i)));                              // aspas (región 2): dibujadas por código (js/comun/dibujo/aspas-dibujo.js)
  if (T.up[i] === 3) ppIconoEsp(c, 'i-cereza', cx, y - r * 0.55, r * 0.75, '#ff4a6a');
  c.restore();
}
// el aspa: el dibujo de Yoshi (i-aspa, tarea 575) y, si aún no ha llegado, el de repuesto por código: una equis blanca con borde, con una chispa de color en cada punta
function ppDibujaAspa(c, x, y, r) {
  if (PP_IMG['i-aspa']) { ppDibujaEn(c, 'i-aspa', x, y, r * 1.6, true); return; }
  const d = r * 0.42;
  c.lineCap = 'round';
  for (const [ancho, color] of [[r * 0.34, '#4a2b2f'], [r * 0.2, '#ffffff']]) {
    c.lineWidth = ancho; c.strokeStyle = color; c.beginPath();
    c.moveTo(x - d, y - d); c.lineTo(x + d, y + d); c.moveTo(x + d, y - d); c.lineTo(x - d, y + d); c.stroke();
  }
  [['#ff6f91', -1, -1], ['#f7c531', 1, -1], ['#3fc79a', -1, 1], ['#45a9f0', 1, 1]].forEach(([col, sx, sy]) => { c.fillStyle = col; c.beginPath(); c.arc(x + sx * d, y + sy * d, r * 0.11, 0, Math.PI * 2); c.fill(); });
}
function ppIconoEsp(c, k, x, y, s, col) {
  if (PP_IMG[k]) { ppDibujaEn(c, k, x, y, s, true); return; }
  c.beginPath(); c.arc(x, y, s * 0.3, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
}

;
// Fans of Pop · las BANDEJAS DE LUJO (tarea #187): tres bandejas con euros a precio fijo (las de PP_BANDEJAS con `euros`), sin
// azar y solo estéticas. Aquí van su tarjeta de la tienda y su compra; la tienda (js/comun/tienda/tienda.js) las pinta en la pestaña Bandejas.
// Los productos (`producto`) tienen precio final, como los packs (ADR 213), y los entrega el servidor (servidor/271, ADR 362).
'use strict';
const ppEsBandejaLujo = B => !!(B && B.euros && B.producto);
// la tarjeta: la muestra, el nombre, la etiqueta «DE LUJO» y el precio en euros
function ppTarjetaBandejaLujoHtml(B) {
  return `${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><small>${tr('DE LUJO')}</small><b>${B.euros}</b>`;
}
// la compra con euros (ppCompraEuros, js/comun/tienda/ofertas.js). La de prueba (panel DEV) la da aquí mismo; la de verdad la entrega el
// servidor, y al volver solo se guarda y se llama a alAcabar. `alAcabar` (opcional): repintar la tienda, por ejemplo.
function ppCompraBandejaLujo(B, alAcabar) {
  const html = `<p>${ppBandejaMuestra(B.id, 40)} ${tr(B.nombre)} · ${B.euros}</p>`;
  ppCompraEuros(tr('Bandeja {b}', { b: tr(B.nombre) }), html, B.producto, () => {
    SAVE.bandejas = Object.assign(SAVE.bandejas || {}, { [B.id]: true });
    SAVE.bandeja = B.id; ppGuarda();
    if (alAcabar) alAcabar();
  }, alAcabar);
}

;
// Fans of Pop · EL DIBUJO DE LAS OFERTAS DE APOYO (tarea 415, ADR 401): la medalla «Fundador», la tele de «Sin anuncios», la taza del café y los churros.
// Son los dibujos de repuesto, por código: se usan hasta que Yoshi entregue sus imágenes (of-fundador, of-sin-anuncios, of-cafe y of-churros en img-liso/;
// PP_IMG_APOYO_HECHAS, en js/comun/dibujo/sprites.js, dice cuáles ya están) y, en cuanto una carga, se pinta ella y no el repuesto.
// · ppApoyoPinta(c, clave, cx, cy, lado): dibuja `clave` ('of-…') centrada en (cx, cy) y cabe en `lado`.
// · ppApoyoIcono(clave, px): lo mismo como imagen en HTML para las tarjetas y las ventanas (la de Yoshi con ppIcono o el repuesto en un PNG pequeño).
// Solo dibuja: sin SAVE ni red. Colores de Fans Of (oro, rosa, cielo); nada lila ni gris.
'use strict';
const PP_APOYO_DIBUJO = Object.freeze((() => {
  const ORO = ['#fff3a0', '#ffc22e', '#c27a00'], ROSA = '#ff6ec7', TINTA = '#7a3a7a';
  const disco = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  const cara = (c, x, y, s) => {   // dos ojitos y una sonrisa, de tamaño s
    disco(c, x - s * 0.5, y, s * 0.16, TINTA); disco(c, x + s * 0.5, y, s * 0.16, TINTA);
    c.strokeStyle = TINTA; c.lineWidth = Math.max(1.5, s * 0.14); c.lineCap = 'round'; c.beginPath(); c.arc(x, y + s * 0.2, s * 0.32, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    disco(c, x - s * 0.95, y + s * 0.3, s * 0.2, 'rgba(255,110,160,0.55)'); disco(c, x + s * 0.95, y + s * 0.3, s * 0.2, 'rgba(255,110,160,0.55)');
  };
  // la medalla dorada con una cinta rosa y una estrella en el centro
  function medalla(c, L) {
    c.fillStyle = ROSA; c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.03;
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * L * 0.06, -L * 0.1); c.lineTo(d * L * 0.3, -L * 0.1 + 0); c.lineTo(d * L * 0.34, L * 0.46); c.lineTo(d * L * 0.17, L * 0.36); c.lineTo(d * L * 0.02, L * 0.46); c.closePath(); c.fill(); c.stroke(); }
    const g = c.createRadialGradient(-L * 0.1, -L * 0.15, L * 0.04, 0, -L * 0.05, L * 0.34);
    g.addColorStop(0, ORO[0]); g.addColorStop(0.6, ORO[1]); g.addColorStop(1, ORO[2]);
    c.fillStyle = g; c.beginPath(); c.arc(0, -L * 0.1, L * 0.32, 0, Math.PI * 2); c.fill(); c.strokeStyle = ORO[2]; c.stroke();
    c.fillStyle = '#fff6c8'; c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? L * 0.07 : L * 0.17; c.lineTo(Math.cos(a) * r, -L * 0.1 + Math.sin(a) * r); }
    c.closePath(); c.fill();
  }
  // la tele de los anuncios, dormida y tachada: sin anuncios
  function tele(c, L) {
    c.fillStyle = '#7ec8ff'; c.strokeStyle = '#2f7fc0'; c.lineWidth = L * 0.04;
    c.beginPath(); c.roundRect(-L * 0.38, -L * 0.28, L * 0.76, L * 0.56, L * 0.1); c.fill(); c.stroke();
    c.fillStyle = '#eaf7ff'; c.beginPath(); c.roundRect(-L * 0.3, -L * 0.2, L * 0.6, L * 0.4, L * 0.06); c.fill();
    c.strokeStyle = TINTA; c.lineWidth = L * 0.03; c.beginPath(); c.arc(-L * 0.1, -L * 0.02, L * 0.05, 0.1 * Math.PI, 0.9 * Math.PI); c.arc(L * 0.1, -L * 0.02, L * 0.05, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    c.strokeStyle = ROSA; c.lineWidth = L * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(-L * 0.36, L * 0.3); c.lineTo(L * 0.36, -L * 0.3); c.stroke();
  }
  // la taza con su cara, su asa y el vapor
  function taza(c, L) {
    c.strokeStyle = '#ff9ccf'; c.lineWidth = L * 0.04; c.lineCap = 'round';
    for (const x of [-0.12, 0.04, 0.2]) { c.beginPath(); c.moveTo(L * x, -L * 0.22); c.bezierCurveTo(L * (x - 0.06), -L * 0.3, L * (x + 0.06), -L * 0.36, L * x, -L * 0.44); c.stroke(); }
    c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.06; c.beginPath(); c.arc(L * 0.34, L * 0.04, L * 0.12, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillStyle = '#ff8cc6'; c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.035;
    c.beginPath(); c.moveTo(-L * 0.36, -L * 0.14); c.lineTo(L * 0.36, -L * 0.14); c.lineTo(L * 0.3, L * 0.3); c.quadraticCurveTo(L * 0.28, L * 0.4, L * 0.16, L * 0.4); c.lineTo(-L * 0.16, L * 0.4); c.quadraticCurveTo(-L * 0.28, L * 0.4, -L * 0.3, L * 0.3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7a3a2a'; c.beginPath(); c.ellipse(0, -L * 0.14, L * 0.36, L * 0.07, 0, 0, Math.PI * 2); c.fill();
    cara(c, 0, L * 0.1, L * 0.1);
  }
  // un cucurucho de papel con churros dorados y un montoncito de azúcar
  function churros(c, L) {
    c.fillStyle = '#ffd64a'; c.strokeStyle = '#c27a00'; c.lineWidth = L * 0.03; c.lineCap = 'round';
    [-0.16, 0, 0.16].forEach((x, k) => { c.save(); c.translate(L * x, -L * 0.06); c.rotate((k - 1) * 0.18); c.beginPath(); c.roundRect(-L * 0.06, -L * 0.34, L * 0.12, L * 0.46, L * 0.05); c.fill(); c.stroke(); c.restore(); });
    c.fillStyle = '#ff8cc6'; c.strokeStyle = '#c43a84';
    c.beginPath(); c.moveTo(-L * 0.3, -L * 0.04); c.lineTo(L * 0.3, -L * 0.04); c.lineTo(L * 0.18, L * 0.42); c.lineTo(-L * 0.18, L * 0.42); c.closePath(); c.fill(); c.stroke();
    cara(c, 0, L * 0.16, L * 0.09);
  }
  const PINTA = { 'of-fundador': medalla, 'of-sin-anuncios': tele, 'of-cafe': taza, 'of-churros': churros };
  const hay = clave => Object.prototype.hasOwnProperty.call(PINTA, clave);
  // `clave` centrada en (cx, cy) dentro de `lado`: la imagen de Yoshi si ya cargó; si no, el repuesto por código
  function pinta(c, clave, cx, cy, lado) {
    if (typeof ppDibujaEn === 'function' && ppDibujaEn(c, clave, cx, cy, lado, true)) return;
    if (!hay(clave)) return;
    c.save(); c.translate(cx, cy); PINTA[clave](c, lado); c.restore();
  }
  const cache = new Map();
  // una imagen en HTML: la de Yoshi (ppIcono) o el repuesto pintado en un lienzo y guardado (uno por clave y tamaño)
  function icono(clave, px) {
    if (typeof PP_IMG !== 'undefined' && PP_IMG[clave]) return ppIcono(clave, px);
    const k = clave + ':' + px;
    if (!cache.has(k)) {
      const cv = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(px * d);
      cv.width = W; cv.height = W;
      const c = cv.getContext('2d'); c.scale(d, d); pinta(c, clave, px / 2, px / 2, px);
      cache.set(k, cv.toDataURL('image/png'));
    }
    return `<img class="pp-ico" data-i="${clave}" src="${cache.get(k)}" alt="" style="width:${px}px;height:${px}px">`;
  }
  return { hay, pinta, icono };
})());
const ppApoyoPinta = PP_APOYO_DIBUJO.pinta, ppApoyoIcono = PP_APOYO_DIBUJO.icono;

;
// Fans of Pop · EL RELIEVE DE LA BANDEJA (tarea #110, Daniel 19-11-2026): con el botón de silicona, la bandeja plana no casaba
// con él. En los mundos cuyo estilo pide `relieve`, la bandeja (cuadrada o con forma, la de siempre o una comprada) se dibuja
// como el molde de un pop-it de verdad: canto grueso con luz arriba y sombra abajo, y un asiento hundido bajo cada botón.
// Las medidas son datos (PP_RELIEVE) y las cuentas, dominio puro; el dibujo va sobre el lienzo de la bandeja (js/comun/dibujo/bandeja.js).
'use strict';

const PP_RELIEVE = Object.freeze({
  canto: 5,          // píxeles que asoma el canto por debajo
  luz: 3,            // píxeles de luz en el filo de arriba
  asiento: 0.47,     // radio del asiento, en celdas (el botón mide 0,46)
  sombra: 0.06,      // lo que baja la sombra del asiento, en celdas
});
// las casillas con botón: [x, y] del centro de cada una, en celdas (dominio)
function ppRelieveAsientos(mask, n) {
  const sal = [];
  for (let i = 0; i < n * n; i++) if (mask[i]) sal.push([(i % n) + 0.5, Math.floor(i / n) + 0.5]);
  return sal;
}
// el canto: una capa oscura que asoma por debajo del borde y un filo claro por arriba, siguiendo la forma
function ppBandejaCanto(c, T, cs) {
  c.save(); c.globalCompositeOperation = 'destination-over'; c.translate(0, PP_RELIEVE.canto);
  ppBandejaMancha(c, T, cs, cs * 0.68, '#55305f'); c.restore();
  c.save(); c.translate(0, -PP_RELIEVE.luz); c.globalAlpha = 0.45;
  ppBandejaMancha(c, T, cs, cs * 0.635, '#ffffff'); c.restore();
}
// el asiento de cada botón: una sombra redonda algo caída, el aro del molde y un filo de luz abajo a la derecha
function ppBandejaAsientos(c, T, cs) {
  const r = cs * PP_RELIEVE.asiento;
  for (const [x, y] of ppRelieveAsientos(T.mask, T.n)) {
    const cx = x * cs, cy = y * cs;
    c.beginPath(); c.arc(cx, cy + cs * PP_RELIEVE.sombra, r, 0, Math.PI * 2); c.fillStyle = 'rgba(70,25,80,0.22)'; c.fill();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = 'rgba(70,25,80,0.16)'; c.fill();
    c.lineWidth = Math.max(1.5, cs * 0.03); c.lineCap = 'round';
    c.beginPath(); c.arc(cx, cy, r, Math.PI * 1.05, Math.PI * 1.75); c.strokeStyle = 'rgba(70,25,80,0.3)'; c.stroke();
    c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.05, Math.PI * 0.75); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
  }
}

;
// Fans of Pop · el MARCO del tablero de cada mundo (tarea 854, ADR 428): un marco ancho con el material que pinta Yoshi (arena, algodón, fieltro…)
// y, dentro, las filas de color. Con la bandeja de la tienda puesta, solo cambia el color de las filas; sin ella, las filas son las del mundo
// (`marco.filas`, js/comun/mundos/estilo-mundo.js). Se dibuja por código una vez por tablero y se guarda en un lienzo aparte, como bandeja.js.
// De momento solo se ve en la alfa y en localhost (ppMarcoVale); sin el dibujo del material cargado, sale la bandeja de siempre.
'use strict';
// ¿este mundo lleva marco ahora? Solo en la alfa y en localhost, y con el dibujo del material ya cargado (el de tu mundo y el siguiente van en la primera tanda; si aún no ha llegado, el tablero sale como siempre y cambia al llegar)
const ppMarcoVale = estilo => ppEsPruebas() && !!(estilo && estilo.marco && PP_IMG[estilo.marco.img]);
const PP_MARCO_RADIO = Object.freeze({ fuera: 0.84, material: 0.78, dentro: 0.57, filas: 0.52 });   // radios de las manchas, en celdas

// los colores de las filas: los de la bandeja puesta (si no es la de siempre) o los del mundo
function ppMarcoFilas(marco) {
  const B = ppBandejaActual();
  return B.filas ? B.filas.map(([h, s, l]) => `hsl(${h} ${s}% ${l}%)`) : marco.filas;
}
function ppBandejaMarco(c, T, g, marco) {
  const img = PP_IMG[marco.img];
  if (!img) { ppBandeja(c, T, g, null, false); return; }   // el material aún no ha llegado: la bandeja de siempre
  const B = ppBandejaActual(), clave = [T.n, T.mask.join(''), marco.img, B.id].join(':');   // las filas y el reflejo salen de la bandeja puesta
  if (!T._marco || T._marco.clave !== clave) T._marco = { clave, cv: ppHazBandejaMarco(T, g, marco, img, ppMarcoFilas(marco), !!B.lujo) };
  const m = 40;
  c.imageSmoothingEnabled = true; c.drawImage(T._marco.cv, g.x - m, g.y - m, g.lado + m * 2, g.lado + m * 2);
}
// una pieza del lienzo recortada a la mancha de radio `radio`
function ppMarcoRecorte(g, m, esc, T, radio, pinta) {
  const [pieza, p] = ppBandejaLienzo(g, m, esc), [mascara, mk] = ppBandejaLienzo(g, m, esc);
  ppBandejaMancha(mk, T, g.celda, g.celda * radio, '#000');
  pinta(p);
  p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'destination-in'; p.drawImage(mascara, 0, 0);
  return pieza;
}
function ppHazBandejaMarco(T, g, marco, img, filas, lujo) {
  const m = 40, esc = 2, cs = g.celda, R = PP_MARCO_RADIO, W = g.lado + m * 2;
  const [cv, c] = ppBandejaLienzo(g, m, esc);
  c.save(); c.translate(0, 7); c.globalAlpha = 0.35; ppBandejaMancha(c, T, cs, cs * R.fuera, '#3a2a1a'); c.restore();   // sombra
  ppBandejaMancha(c, T, cs, cs * R.fuera, marco.borde);
  const material = ppMarcoRecorte(g, m, esc, T, R.material, p => p.drawImage(img, -m, -m, W, W));
  const dentro = ppMarcoRecorte(g, m, esc, T, R.filas, p => {
    ppBandejaFranjas(p, T, g, m, y => filas[y % filas.length]);
    p.globalAlpha = 0.2; p.drawImage(img, -m, -m, W, W); p.globalAlpha = 1;   // un poco del material también en las filas
    if (lujo) ppBandejaReflejo(p, g, m);
  });
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(material, 0, 0); c.restore();
  ppBandejaMancha(c, T, cs, cs * R.dentro, marco.borde);   // el borde de las filas
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(dentro, 0, 0); c.restore();
  return cv;
}

;
// Fans of Pop · el camino de Yoshi en el mapa (tarea 324, js/comun/dibujo/yoshi-nuevo.js): en los 7 mundos que lo tienen,
// la carretera se pinta con su suelo, salen sus adornos entre los niveles y cada nivel es su plataforma (la del jefe, la de «VS»).
// Si el dibujo aún no ha llegado, devuelve null o false y js/comun/camino/mapa.js pinta lo de siempre.
'use strict';
// el suelo del camino del mundo (su imagen), o null si no toca
function ppCaminoSuelo(fondo) {
  const w = PP_YOSHI.camino(fondo);
  if (!w) return null;
  PP_YOSHI.pide(fondo);
  return PP_IMG['cm-' + w + '-suelo'] || null;
}
// la carretera con el suelo de Yoshi: un borde y el dibujo repetido, que baja con la cámara
// `pixel`: el suelo de un mundo píxel (64 px): más grande y sin suavizado, para que se vean sus cuadraditos
function ppCaminoCarretera(c, tramo, suelo, borde, pixel = false) {
  tramo(54, borde);
  const pat = c.createPattern(suelo, 'repeat'), s = pixel ? 2 : 0.5;
  pat.setTransform(new DOMMatrix().scale(s).translateSelf(0, PP_MAPA.cam * PP_PASO / s));
  c.imageSmoothingEnabled = !pixel;
  tramo(44, pat);
}
// los adornos entre niveles (PP_YOSHI.adorno dice cuáles), con su sombra y un balanceo suave
function ppCaminoAdornos(c, fondo, N, t) {
  const w = PP_YOSHI.camino(fondo);
  for (let i = 0; i < N; i++) {
    const a = PP_YOSHI.adorno(i); if (!a) continue;
    const [x, y] = ppNivelPos(i), ay = y - PP_PASO / 2;
    if (ay < -70 || ay > PP_V.H + 70) continue;
    const ax = Math.max(60, Math.min(480, x > 270 ? x - a.aparte : x + a.aparte));
    c.save(); c.globalAlpha = 0.18; c.fillStyle = '#3a2040';
    c.beginPath(); c.ellipse(ax, ay + a.lado * 0.42, a.lado * 0.36, a.lado * 0.09, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    c.translate(ax, ay + a.lado * 0.45); c.rotate(Math.sin(t * 1.6 + i * 1.3) * 0.05); if (a.gira) c.scale(-1, 1);
    ppDibujaEn(c, 'cm-' + w + '-adorno-' + a.n, 0, -a.lado * 0.45, a.lado, true); c.restore();
  }
}
// la plataforma de un nivel, movida para que el centro de su cara caiga en (x, y), donde va el número; false si no la hay
function ppCaminoPlataforma(c, fondo, jefe, x, y, lado) {
  const w = PP_YOSHI.camino(fondo), pk = w + (jefe ? '-vs' : '-nivel');
  if (!w || !PP_IMG['cm-' + pk]) return false;
  const [dx, dy] = PP_YOSHI.cara[pk] || [0, 0];
  return !!ppDibujaEn(c, 'cm-' + pk, x - dx * lado, y - dy * lado, lado, true);
}

;
// Fans of Pop · LA BARRA DE COMPAÑEROS DEL CAMINO (tarea 737, opción 3 «cartitas» que eligió Pepins el 09-12-2026): bajo la barra de corazones,
// una franja amarilla con una cartita de color por hueco del equipo (el compañero y su nombre) y un + en los huecos libres; tocar cualquiera
// abre tu equipo. La llama ppPintaMapa (js/comun/camino/mapa.js) en cada fotograma, solo con el equipo abierto y algún compañero puesto.
'use strict';
const PP_CAMINO_EQUIPO = Object.freeze({ alto: 66, carta: [54, 56], paso: 70,
  colores: ['#ff6ec7', '#38c6e0', '#ffb02e', '#7ad35a', '#ff8a2a'], fondos: ['#ffd9ee', '#d4f5fb', '#fff0c9', '#e4f8d6', '#ffe1c8'], giros: [-4, 3, -2, 4, -3] });
// la cartita k: torcida un poco, con su marco de color; dentro, el compañero o un +
function ppCaminoCarta(c, k, id, x, y, t) {
  const K = PP_CAMINO_EQUIPO, [w, h] = K.carta, col = K.colores[k % 5];
  c.save(); c.translate(x, y); c.rotate((K.giros[k % 5] * Math.PI) / 180);
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.roundRect(-w / 2 - 4, -h / 2, w + 8, h + 8, 14); c.fill();
  if (id) { const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, K.fondos[k % 5]); c.fillStyle = g; }
  else c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.fill();
  c.lineWidth = id ? 5 : 3; c.strokeStyle = id ? col : '#ffc93a'; c.stroke();
  if (id) ppSlimeRepuestoOImagen(c, id, 0, -2, 18, t, 1);
  else ppTexto(c, '+', 0, 1, 34, '#e09a00', 'center', '#fff');
  c.restore();
  if (!id) return;
  const d = ppSlimeDe(id), nombre = tr((d && d.nombre) || id);
  c.font = `700 ${Math.round(13 * PP_LETRA)}px ${PP_FUENTE}`;
  const ancho = Math.min(K.paso - 2, c.measureText(nombre).width + 12);
  c.fillStyle = col; c.beginPath(); c.roundRect(x - ancho / 2, y + h / 2 - 9, ancho, 19, 9.5); c.fill();
  ppTextoCabe(c, nombre, x, y + h / 2 + 0.5, 13, ancho - 8, '#fff', col);
}
// la franja entera; arriba: donde empieza (bajo la barra de corazones). Devuelve los toques (abren tu equipo)
function ppPintaEquipoCamino(c, eq, huecos, arriba, t) {
  const K = PP_CAMINO_EQUIPO, y = arriba + K.alto / 2;
  c.fillStyle = 'rgba(194,122,0,0.35)'; c.beginPath(); c.roundRect(20, arriba + 4, 500, K.alto, 22); c.fill();
  const g = c.createLinearGradient(0, arriba, 0, arriba + K.alto); g.addColorStop(0, '#fff8dc'); g.addColorStop(1, '#ffe9a6');
  c.fillStyle = g; c.beginPath(); c.roundRect(20, arriba, 500, K.alto, 22); c.fill();
  c.lineWidth = 4; c.strokeStyle = '#ffc93a'; c.beginPath(); c.roundRect(22, arriba + 2, 496, K.alto - 4, 20); c.stroke();
  const toques = [];
  for (let k = 0; k < huecos; k++) {
    const x = 270 + (k - (huecos - 1) / 2) * K.paso;
    ppCaminoCarta(c, k, eq[k], x, y, t);
    toques.push({ x, y, r: 30, f: () => { play('select'); ppVentanaCompaneros('equipo'); } });
  }
  return toques;
}

;
// Fans of Pop · MAPA: el camino de un mundo (como los juegos de niveles: una carretera que serpentea con un nivel en cada
// burbuja). Arriba, el mundo con flechas para ir a los ya abiertos y, si su jefe está ganado, el interruptor NORMAL/DIFÍCIL
// (el difícil se pinta de noche). Abajo, los corazones con el reloj del siguiente, las estrellas, las monedas y el equipo.
// Se arrastra para ver los niveles pasados; tocar uno ya pasado lo repite (para sacar más estrellas); antes sale su ficha (js/comun/mundos/ficha-nivel.js).
'use strict';
const PP_MAPA = { cam: null, obj: 0, m: null, dif: false, toque: null };
const PP_PASO = 128;   // distancia entre niveles
let PP_NODOS_MAPA = [], PP_BOTONES_MAPA = [];
function ppNivelPos(i) { return [270 + Math.sin(i * 1.15) * 140, PP_V.H * 0.64 - (i - PP_MAPA.cam) * PP_PASO]; }
function ppMapaVer(m, dif) { PP_MAPA.m = m; PP_MAPA.dif = dif === 2 ? 2 : dif ? 1 : 0; PP_MAPA.cam = null; }   // 0 fácil, 1 difícil, 2 pesadilla
// la manita que señala: dibujo de Yoshi (img/i-mano.png, Daniel eligió la semilla 11): manita kawaii con el ÍNDICE hacia
// abajo, el pulgar al lado y el puño rosa. La punta del índice está en la columna 16 de 22 de la fila de abajo: se coloca
// para que caiga justo en el centro del objetivo y pulsa arriba y abajo. Si aún no está, una flechita.
const PP_MANO_PUNTA = 16.5 / 22;
function ppMano(c, x, y, t) {
  const b = Math.abs(Math.sin(t * 5)) * 16, im = PP_IMG['i-mano'];
  c.save(); c.imageSmoothingEnabled = PP_LISO;
  if (im) { const s = PP_LISO ? 66 / im.width : 3, w = im.width * s, h = im.height * s; c.drawImage(im, Math.round(x - w * PP_MANO_PUNTA), Math.round(y - h - b + 3), w, h); }
  else { c.translate(x, y - b); c.beginPath(); c.moveTo(0, 0); c.lineTo(16, -28); c.lineTo(-16, -28); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#7a3a7a'; c.stroke(); }
  c.restore();
}
// el fondo de NOCHE del modo difícil: el mismo dibujo, oscurecido a azul noche y con estrellitas que parpadean
function ppNoche(c, t) {
  c.save();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5a64c8'; c.fillRect(0, 0, 540, PP_V.H);
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(16,20,64,0.32)'; c.fillRect(0, 0, 540, PP_V.H);
  for (let k = 0; k < 28; k++) {
    const x = (k * 157) % 530 + 5, y = (k * 241) % (PP_V.H * 0.8), a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + k * 2.3)), s = 3 + (k % 3) * 2;
    c.globalAlpha = a; c.fillStyle = k % 4 ? '#fff6c8' : '#ffd1ec';
    c.beginPath(); c.moveTo(x, y - s * 2); c.quadraticCurveTo(x, y, x + s * 2, y); c.quadraticCurveTo(x, y, x, y + s * 2); c.quadraticCurveTo(x, y, x - s * 2, y); c.quadraticCurveTo(x, y, x, y - s * 2); c.fill();
  }
  c.restore();
}
// el fondo ROJO de la pesadilla: el mismo dibujo teñido de rojo oscuro, con chispas que suben como brasas
function ppRojo(c, t) {
  c.save();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#e04050'; c.fillRect(0, 0, 540, PP_V.H);
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(70,0,12,0.38)'; c.fillRect(0, 0, 540, PP_V.H);
  for (let k = 0; k < 26; k++) {
    const x = (k * 157) % 530 + 5 + Math.sin(t * 1.3 + k) * 8, y = PP_V.H - ((t * (20 + (k % 5) * 9) + k * 97) % (PP_V.H + 40)), s = 2 + (k % 3);
    c.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(t * 2 + k)); c.fillStyle = k % 3 ? '#ffb070' : '#ff5a5a';
    c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
// una moneda en el lienzo (dibujo de Yoshi; si aún no está, una bolita dorada)
function ppMoneda(c, x, y, s) {
  if (ppDibujaEn(c, 'i-moneda', x, y, PP_LISO ? s * 1.25 : s, true)) return;
  c.beginPath(); c.arc(x, y, s * 0.42, 0, Math.PI * 2); c.fillStyle = '#ffd64a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c98a12'; c.stroke();
}
// una perla (la moneda de pago); si aún no está el dibujo, una bolita rosa nacarada
function ppPerla(c, x, y, s) {
  if (ppDibujaEn(c, 'i-perla', x, y, PP_LISO ? s * 1.25 : s, true)) return;
  c.beginPath(); c.arc(x, y, s * 0.4, 0, Math.PI * 2); c.fillStyle = '#ffd1ec'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c43a84'; c.stroke();
  c.beginPath(); c.arc(x - s * 0.12, y - s * 0.12, s * 0.1, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
}
// el jefe en su burbuja del camino: el de ese mundo (ppRivalJefe, js/comun/mundos/niveles.js: el CEO, el CEO espacial en el 10 o el disfrazado de la
// región 2), centrado y grande (Pepins eligió el tamaño B el 04-12-2026; antes salía siempre el CEO de traje, más pequeño y un poco subido)
const PP_JEFE_CAMINO_R = 44;
function ppPintaJefeCamino(c, m, x, y, t) { ppSlimeRepuestoOImagen(c, ppRivalJefe(m), x, y, PP_JEFE_CAMINO_R, t, 1); }
// lo que dice un jefe aún sin ganar: «¡JEFE!» debajo o, si lo saltaste con perlas (pendiente, tarea #95), el banderín «¡TE ESPERA!» encima
function ppEtiquetaJefe(c, m, dif, x, y, r, t) {
  if (!dif && ppPendiente(m)) ppBanderin(c, x, y - r - 96, t);
  else ppTexto(c, tr('¡JEFE!'), x, y + r + 12, 26, '#ff8a2a', 'center', '#fff');
}
// el banderín naranja «¡TE ESPERA!» sobre un jefe pendiente (tarea #95): un mástil con su tela, que ondea y late
function ppBanderin(c, x, y, t) {
  const s = 1 + Math.sin(t * 5) * 0.06, ola = Math.sin(t * 4) * 4;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7a4a8a'; c.fillRect(-3, -6, 6, 58);
  c.beginPath(); c.moveTo(-82, -30); c.quadraticCurveTo(0, -38 + ola, 82, -30); c.lineTo(82, 10); c.quadraticCurveTo(0, 2 + ola, -82, 10); c.closePath();
  c.fillStyle = '#ff8a2a'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c2510a'; c.stroke();
  ppTexto(c, tr('¡TE ESPERA!'), 0, -11 + ola / 2, 24, '#fff', 'center', '#c2510a');
  c.restore();
}
// el «!» naranja que late en la flecha hacia un mundo con el jefe pendiente (izquierda: uno anterior; derecha: uno posterior)
function ppAvisoFlechas(c, m, t) {
  const lista = PP_P.pendientes || [], late = 1 + Math.abs(Math.sin(t * 5)) * 0.18;
  const pinta = x => {
    c.save(); c.translate(x, 40); c.scale(late, late);
    c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fillStyle = '#ff8a2a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    ppTexto(c, '!', 0, 1, 22, '#fff', 'center', '#c2510a');
    c.restore();
  };
  if (m > 0 && lista.some(k => k < m)) pinta(148);
  if (lista.some(k => k > m)) pinta(436);
}
// un botón redondo de caramelo con una flecha (dibujada, sin emojis)
function ppFlecha(c, x, y, dir) {
  c.save(); c.translate(x, y); c.scale(0.78, 0.78);   // más pequeña, para no tapar el nombre del mundo (tarea de nombres tapados, Pepins 09-12-2026)
  c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fillStyle = '#ff9ccf'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c43a84'; c.stroke();
  c.beginPath(); c.moveTo(-8 * dir, -12); c.lineTo(10 * dir, 0); c.lineTo(-8 * dir, 12); c.closePath(); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
// el botón del selector de regiones: un caramelo con la cuadrícula de mundos (dibujada, sin emojis)
function ppBotonRegiones(c, x, y) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.arc(0, 0, 28, 0, Math.PI * 2); c.fillStyle = '#ffb057'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c2510a'; c.stroke();
  c.fillStyle = '#fff';
  for (const [dx, dy] of [[-13, -13], [2, -13], [-13, 2], [2, 2]]) { c.beginPath(); c.roundRect(dx, dy, 11, 11, 3); c.fill(); }
  c.restore();
}
function ppPintaMapa(c, t) {
  const P = PP_P, actual = ppMundoActual();
  if (PP_MAPA.m === null || PP_MAPA.m > actual) ppMapaVer(actual, false);
  if (PP_MAPA.dif && !ppDifAbierto(PP_MAPA.m)) PP_MAPA.dif = 0;
  if (PP_MAPA.dif === 2 && !ppPesAbierta(PP_MAPA.m)) PP_MAPA.dif = 1;
  const m = PP_MAPA.m, dif = PP_MAPA.dif, M = PP_MUNDOS[m], inicio = ppInicioMundo(m), N = M.niveles, va = ppVaPor(m, dif);
  const est = ppEstDe(dif), pes = dif === 2, fondo = PP_YOSHI.fondoMapa(M.fondo);   // el del mundo, o el de un mundo píxel en pruebas (panel DEV)
  if (PP_MAPA.cam === null) ({ cam: PP_MAPA.cam, obj: PP_MAPA.obj } = PP_FICHA_REGLA.camara(va, N));   // un nivel por debajo del tuyo (js/comun/mundos/ficha-nivel-reglas.js)
  PP_MAPA.cam += (PP_MAPA.obj - PP_MAPA.cam) * (PP_MAPA.toque ? 0.5 : 0.08);   // la cámara sube sola hasta el nivel que toca
  ppPintaFondo(c, fondo, t, dif);   // difícil, de noche; pesadilla, en rojo (ppPintaFondo)
  // la carretera: borde rosa, centro blanco y puntitos de colores
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const tramo = (ancho, color, dash) => { c.beginPath(); c.setLineDash(dash || []); for (let i = 0; i < N; i++) { const [x, y] = ppNivelPos(i); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = ancho; c.strokeStyle = color; c.stroke(); };
  const suelo = ppCaminoSuelo(fondo);   // el camino de Yoshi, si el mundo lo tiene (js/comun/camino/mapa-camino.js)
  if (suelo) ppCaminoCarretera(c, tramo, suelo, pes ? '#c8323c' : dif ? '#8a8ff0' : PP_YOSHI.filo(fondo) || 'rgba(255,255,255,0.9)', PP_YOSHI.esPixel('cm-' + PP_YOSHI.camino(fondo) + '-suelo'));   // el filo, del color de su suelo
  else { tramo(46, pes ? '#c8323c' : dif ? '#8a8ff0' : '#ff9ccf'); tramo(34, pes ? '#ffe6e0' : '#fffaf2'); tramo(8, pes ? '#ff8a8a' : dif ? '#c8ccff' : '#ffd1ec', [2, 22]); }
  c.restore();
  PP_CAMINO_VIDA.detras(c, m, dif, N, t, !!suelo);   // la moneda escondida de un mundo píxel, detrás de su adorno (js/comun/camino/camino-vida.js, tarea 719)
  if (suelo) ppCaminoAdornos(c, fondo, N, t);
  PP_NODOS_MAPA = []; PP_BOTONES_MAPA = [];
  // con la ficha de nivel, los cerrados también se tocan: avisan de cuál pasar antes (js/comun/mundos/ficha-nivel.js)
  for (let i = N - 1; i >= 0; i--) {
    const [x, y] = ppNivelPos(i); if (y < -90 || y > PP_V.H + 90) continue;
    const g = inicio + i, hecho = i < va, aqui = i === va, jefe = ppEsJefe(g), dificil = ppEsDificil(g);
    const late = aqui ? 1 + Math.sin(t * 5) * 0.06 : 1, r = (jefe ? 60 : 46) * late;
    c.save(); if (i > va) c.globalAlpha = 0.6;
    if (aqui) { c.beginPath(); c.arc(x, y, r + 14 + Math.sin(t * 5) * 4, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill(); }
    const col = jefe ? 'amarillo' : PP_COLORES[i % PP_COLORES.length], sp = 'b-' + col + (hecho ? '-abajo' : '-arriba');
    const placa = suelo && ppCaminoPlataforma(c, fondo, jefe, x, y, r * 2.3);   // la plataforma de Yoshi (js/comun/camino/mapa-camino.js)
    if (!placa && !ppDibujaEn(c, sp, x, y, r * 2.3, true)) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = ppColorBurbuja(i % 6, 1); c.fill(); c.lineWidth = 4; c.strokeStyle = '#7a4a8a'; c.stroke(); }
    if (jefe) ppPintaJefeCamino(c, m, x, y, t);
    else ppTexto(c, String(g + 1), x, y + 2, 46, '#fff', 'center', dificil || dif ? '#3a3a9a' : '#7a4a8a');
    c.restore();
    // debajo: las estrellas ganadas, o lo que hay en el nivel
    if (hecho) for (let k = 0; k < 3; k++) ppEstrella(c, x - 30 + k * 30, y + r + 10, 26, k < (est[g] || 0));
    else if (jefe) ppEtiquetaJefe(c, m, dif, x, y, r, t);
    else if (!dif && M.amigos.includes(i + 1)) ppTexto(c, tr('¡Amigo!'), x, y + r + 12, 22, '#ff6ec7', 'center', '#fff');
    else if (dificil) ppTexto(c, tr('Difícil'), x, y + r + 12, 22, '#c43a84', 'center', '#fff');
    if (aqui) ppMano(c, x, y, t);
    PP_NODOS_MAPA.push({ x, y, r: r + 26, g, dif, i, cerrado: PP_FICHA_REGLA.toque(i, va) === 'cerrado' });
  }
  PP_CAMINO_VIDA.encima(c, m, dif, va, t);   // en un mundo píxel: compañero, lucecitas y cuadraditos (tareas 718 a 721)
  ppPintaAmigosMapa(c, m, dif, t);   // las caras de los amigos junto a su nivel, solo en fácil (js/comun/camino/mapa-amigos.js)
  // arriba: el mundo, con flechas a los otros mundos abiertos, y el interruptor normal / difícil
  c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.roundRect(20, 18, 500, 96, 24); c.fill();
  ppTitulo(c, tr('Mundo {n}', { n: m + 1 }), 270, 52, 40);
  // el nombre del mundo con la estrella al lado (tarea #373: sube de la barra de abajo)
  PP_MAPA.estrella = ppBarraNombreMundo(c, tr(M.nombre) + (pes ? ' · ' + tr('Pesadilla') : dif ? ' · ' + tr('Difícil') : ''), 94, pes ? '#8a1020' : dif ? '#3a3a9a' : '#c43a84', P.estrellas);
  PP_BOTONES_MAPA.push({ x: 270, y: 66, r: 48, f: () => ppPresentaMundo(m) });   // radio 48: solo la tarjeta del título, sin pisar el selector de dificultad. Tocar el título vuelve a enseñar la presentación del mundo (tarea #272)
  if (m > 0) { ppFlecha(c, 126, 52, -1); PP_BOTONES_MAPA.push({ x: 126, y: 52, r: 34, f: () => PP_CARGA.cuando(PP_CARGA.deMundo(m - 1), () => ppMapaVer(m - 1, false)) }); }   // con los dibujos del otro mundo (js/comun/partida/carga-dibujos.js)
  // las flechas, a los lados del título (la esquina derecha queda libre: el camino ya no tiene pausa, tarea #272)
  if (m < actual) { ppFlecha(c, 414, 52, 1); PP_BOTONES_MAPA.push({ x: 414, y: 52, r: 34, f: () => PP_CARGA.cuando(PP_CARGA.deMundo(m + 1), () => ppMapaVer(m + 1, false)) }); }
  ppAvisoFlechas(c, m, t);   // un «!» en la flecha que lleva a un jefe pendiente
  ppBotonRegiones(c, 62, 66); PP_BOTONES_MAPA.push({ x: 62, y: 66, r: 28, f: () => ppVentanaRegiones() });   // el selector de las 10 regiones (js/comun/pantallas/pantalla-regiones.js, tarea #152)
  PP_AGENDA.botonMapa(c, 482, 56, { lado: 66 });   // la agenda de Lola, arriba a la derecha (js/comun/agenda/agenda-juego.js, tarea 588); el librito de Yoshi con contorno rosa, centrado en su hueco, con «Agenda» debajo (Pepins, 09-12-2026, tarea 592)
  // el selector FÁCIL · DIFÍCIL · PESADILLA (Daniel, 31-10-2026): cada modo sale cuando se abre; el que está cerrado, con candado gris
  if (ppDifAbierto(m)) {
    const y = 148, modos = [[tr('FÁCIL'), '#ff6eb5', '#c43a84'], [tr('DIFÍCIL'), '#4a54c8', '#2a2a7a'], [tr('PESADILLA'), '#c8323c', '#6a0a14']];
    const w = 150, x0 = 270 - (w * 3 + 8) / 2;
    c.fillStyle = 'rgba(255,255,255,0.78)'; c.beginPath(); c.roundRect(x0 - 4, y - 26, w * 3 + 16, 52, 26); c.fill();
    modos.forEach(([txt, col, borde], k) => {
      const x = x0 + k * (w + 4) + w / 2, abierto = k < 2 || ppPesAbierta(m), on = dif === k;
      if (on) { c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y - 22, w, 44, 22); c.fill(); }
      ppTexto(c, txt, x, y + 1, 22, on ? '#fff' : abierto ? col : '#b8a8c0', 'center', on ? borde : '#fff');
      if (abierto) PP_BOTONES_MAPA.push({ x, y, r: 56, f: () => { if (dif !== k) ppMapaVer(m, k); } });
    });
  }
  ppRetosChipMapa(c, m, ppDifAbierto(m) ? 226 : 150);   // los retos del mundo, bajo el título y el selector de modo (js/comun/retos/retos-vista.js, tarea #152)
  // abajo: la barra de corazones, monedas y perlas (tarea #373, boceto A de Pepins: una pastilla centrada, js/comun/pantallas/barra-recursos.js) y, con
  // amigos, el equipo debajo; encima de la barra fija INICIO · EQUIPO · TIENDA (js/comun/camino/camino-barra.js, tarea #267). La estrella, arriba
  const EM = ppEquipoMapa(dif), conEquipo = ppPrimerosVe('equipo') && EM.eq.length > 0, yb = PP_V.H - 126 - (conEquipo ? 136 : 84);
  PP_LATERAL.fijaTope(yb);   // hasta dónde bajan los botones del lateral derecho (js/comun/tienda/lateral-globo.js, tarea 739)
  // con el equipo abierto y amigos en el del modo (js/comun/coleccion/coleccion-juego.js), las cartitas bajo la barra (tarea 737, js/comun/camino/camino-equipo.js)
  if (conEquipo) PP_BOTONES_MAPA.push(...ppPintaEquipoCamino(c, EM.eq, EM.huecos, yb + 80, t));
  const vidas = ppVidas(), S = ppBarraRecursos(c, 'camino', 270, yb + 32);
  PP_MAPA.cuentas = [PP_MAPA.estrella, S.monedas, S.perlas];   // adonde vuela el regalo de un estreno (js/comun/pantallas/primeros-pasos-juego.js: la [1], las monedas)
  if (ppPrimerosVe('amigos')) ppPintaAvisoBuzon(c, S.corazones[0].x, yb - 6);   // regalos esperando en el buzón de corazones (js/comun/amigos/pantalla-buzon.js)
  if (ppPrimerosVe('amigos')) ppBotonesPedirMapa(vidas, S.corazones[0].x, S.corazones[1].x - S.corazones[0].x, S.corazones[0].y);   // pedir a amigos tocando un corazón (js/comun/amigos/pantalla-corazones.js)
  PP_BOTONES_MAPA.push({ x: S.mas.x, y: S.mas.y, r: S.mas.r, f: () => ppTienda(null, 'perlas') });
  PP_BOTONES_MAPA.push(...PP_INFINITAS.botones(S));   // con infinitos, los corazones y su etiqueta explican qué son (js/comun/mundos/infinitas.js, tarea 410)
  PP_CAMINO_VIDA.arriba(c, t, { arriba: (ppDifAbierto(m) ? 204 : 150) + 34, abajo: yb - 10 });   // el bocadillo y los «+monedas», encima de las barras; los toques, solo entre ellas
  PP_FICHA.pintaMapa(c, t, { m, inicio, va, N, abajo: yb - 10 });   // el botón MI NIVEL y el aviso de un nivel cerrado (js/comun/mundos/ficha-nivel.js, tarea 447)
  ppPintaAdelanto(c, t);   // encima de todo: el cartel de un amigo que te ha adelantado (tarea 384, js/comun/amigos/amigos-adelanta-juego.js)
}
/* ---------- tocar y arrastrar el mapa ---------- */
function ppMapaAbajo(lx, ly) { PP_MAPA.toque = { x: lx, y: ly, y0: ly, obj0: PP_MAPA.obj, movido: false }; }
function ppMapaMueve(lx, ly) {
  const q = PP_MAPA.toque; if (!q) return;
  if (Math.abs(ly - q.y0) > 14) q.movido = true;
  if (q.movido && PP_MAPA.m !== null) PP_MAPA.obj = clamp(q.obj0 + (ly - q.y0) / PP_PASO, 0, PP_MUNDOS[PP_MAPA.m].niveles - 1);   // bajar el dedo enseña los de más arriba
}
// un botón del camino es un círculo { x, y, r } o una caja { caja: [x, y, ancho, alto] } (el cartel de un amigo que adelanta, js/comun/amigos/amigos-adelanta-juego.js)
function ppMapaToca(b, x, y) {
  if (!b.caja) return Math.hypot(x - b.x, y - b.y) <= b.r;
  const [bx, by, w, h] = b.caja;
  return x >= bx && x <= bx + w && y >= by && y <= by + h;
}
function ppMapaArriba() {
  const q = PP_MAPA.toque; PP_MAPA.toque = null;
  if (!q || q.movido) return;
  for (const b of PP_BOTONES_MAPA) if (ppMapaToca(b, q.x, q.y)) { play('select'); b.f(); return; }
  // la burbuja más cercana al dedo (con la ficha también están las cerradas, y sus círculos se pisan con los vecinos)
  let cerca = null, dist = Infinity;
  for (const nd of PP_NODOS_MAPA) { const dd = Math.hypot(q.x - nd.x, q.y - nd.y); if (dd <= nd.r && dd < dist) { cerca = nd; dist = dd; } }
  if (cerca) PP_CARGA.cuando(PP_CARGA.deMundo(ppMundoDe(cerca.g)[0]), () => PP_FICHA.toca(cerca));   // con los dibujos de su mundo (js/comun/partida/carga-dibujos.js); luego su ficha (js/comun/mundos/ficha-nivel.js)
  else PP_CAMINO_VIDA.toca(q.x, q.y);   // la moneda escondida, el compañero o una cosita del fondo (js/comun/camino/camino-vida.js)
}

;
// Fans of Pop · LAS CARAS DE LOS AMIGOS EN EL MAPA DEL CAMINO (tarea #145, ADR 189).
// · ppPintaAmigosMapa(c, m, dif, t): lo llama ppPintaMapa en cada fotograma; solo en el modo fácil y con un latido
//   ya recibido (PP_AMIGOS_SRV.ultimo(): nunca habla con el servidor). Junto a cada nivel del mundo m apila hasta 3 caritas de los amigos que van por él.
// · ppAmigosMapaPuestos(grupos, posDe, hasta): lo PURO (dónde va cada cara respecto al nivel y a qué lado); sin dibujo ni globales del juego.
// · Cada personaje se dibuja una vez en un canvas pequeño (ppAmigosMapaCara) para no repintar el compañero entero cada fotograma. No reciben toques.
'use strict';
const PP_AMIGOS_MAPA = Object.freeze({ cara: 34, paso: 30, hueco: 68, mitad: 270, porNivel: 3, nombreMax: 14, anchoNombre: 120, fuera: 90 });   // el nombre entero (14 letras, como en amigos-reglas.js); si no cabe en anchoNombre, la letra encoge (reporte 105)
const ppAmigosMapaCaches = new Map();   // personaje -> { cv, veces, hasta }
// puestos de las caras: grupos = [{ nivel, codigos }] (PP_AMIGOS_REGLAS.carasMapa), posDe(nivel) = [x, y] del centro; hasta = alto de la pantalla.
// Van al lado del centro del camino que tiene más sitio, apiladas en vertical; el nombre solo si hay una sola cara.
function ppAmigosMapaPuestos(grupos, posDe, hasta) {
  const K = PP_AMIGOS_MAPA, puestos = [];
  for (const g of grupos) {
    const [x, y] = posDe(g.nivel);
    if (!(y > -K.fuera && y < hasta + K.fuera)) continue;
    const lado = x < K.mitad ? -1 : 1, n = g.codigos.length;
    g.codigos.forEach((codigo, k) => puestos.push({ codigo, nivel: g.nivel, x: x + lado * K.hueco, y: y - 6 + (k - (n - 1) / 2) * K.paso, nombre: n === 1 }));
  }
  return puestos;
}
const ppAmigosMapaCorto = n => Array.from(String(n || '')).slice(0, PP_AMIGOS_MAPA.nombreMax).join('');
// el personaje del perfil del amigo (un id de compañero); sin perfil, Lola
const ppAmigosMapaPersonaje = a => (a && a.perfil && typeof a.perfil.personaje === 'string' && a.perfil.personaje) || 'lola';
// el dibujo pequeño de un personaje, cacheado; se rehace unas pocas veces por si su imagen aún no había cargado
function ppAmigosMapaCara(id) {
  const K = PP_AMIGOS_MAPA, ahora = Date.now();
  let e = ppAmigosMapaCaches.get(id);
  if (e && ahora < e.hasta) return e.cv;
  const lado = K.cara + 12;
  const cv = e ? e.cv : document.createElement('canvas');
  cv.width = lado; cv.height = lado;
  const g = cv.getContext('2d');
  g.beginPath(); g.arc(lado / 2, lado / 2, K.cara / 2 + 2, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();   // el contorno blanco grueso
  g.save(); g.beginPath(); g.arc(lado / 2, lado / 2, K.cara / 2 - 1, 0, Math.PI * 2); g.clip(); g.fillStyle = '#ffeaf6'; g.fill();
  ppSlimeRepuestoOImagen(g, id, lado / 2, lado / 2 + 3, K.cara * 0.5, 0, 1);
  g.restore();
  const veces = (e ? e.veces : 0) + 1;
  ppAmigosMapaCaches.set(id, { cv, veces, hasta: veces < 4 ? ahora + 1500 : Infinity });
  return cv;
}
function ppAmigosMapaPinta(c, puestos, porCodigo) {
  const lado = PP_AMIGOS_MAPA.cara + 12;
  for (const p of puestos) {
    const a = porCodigo.get(p.codigo);
    c.drawImage(ppAmigosMapaCara(ppAmigosMapaPersonaje(a)), p.x - lado / 2, p.y - lado / 2);
    const nombre = p.nombre && a ? ppAmigosMapaCorto(a.nombre) : '';
    const medio = PP_AMIGOS_MAPA.anchoNombre / 2;
    if (nombre) ppTextoCabe(c, nombre, Math.max(medio, Math.min(540 - medio, p.x)), p.y + lado / 2 + 2, 16, PP_AMIGOS_MAPA.anchoNombre, '#fff', '#c43a84');
  }
}
function ppPintaAmigosMapa(c, m, dif, t) {
  if (dif) return;
  if (typeof PP_AMIGOS_SRV === 'undefined' || typeof PP_AMIGOS_SRV.ultimo !== 'function') return;
  const l = PP_AMIGOS_SRV.ultimo();
  if (!l || !Array.isArray(l.amigos) || !l.amigos.length) return;
  const grupos = PP_AMIGOS_REGLAS.carasMapa(l.amigos, m, PP_AMIGOS_MAPA.porNivel);
  const N = PP_MUNDOS[m].niveles;
  const puestos = ppAmigosMapaPuestos(grupos.filter(g => g.nivel < N), ppNivelPos, PP_V.H);
  ppAmigosMapaPinta(c, puestos, new Map(l.amigos.map(a => [a.codigo, a])));
}
if (typeof module !== 'undefined') module.exports = { ppAmigosMapaPuestos, ppAmigosMapaCorto, ppAmigosMapaPersonaje };

;
// Fans of Pop · REGLAS del camino con vida del Mundo Píxel (dominio; tareas 718 a 721, las ideas del boceto que eligió Pepins el 08-12-2026):
// qué mundos lo llevan, detrás de qué adorno se esconde la moneda de cada camino, cuáles has encontrado y cuándo toca el premio de las 10,
// qué frase dice el compañero de rescate junto a su nivel 7 y cuándo se enciende cada lucecita de los niveles ganados. Funciones puras:
// sin SAVE, reloj, azar, DOM ni dibujo (la hora y lo guardado llegan de fuera). Lo usa js/comun/camino/camino-vida.js.
// Las monedas de las cositas del camino (tarea 718) usan las reglas del tablero (PP_TABLERO_VIDA_R.moneda): comparten su tope al día.
'use strict';
const PP_CAMINO_VIDA_R = Object.freeze((() => {
  const PRIMERO = 20, MUNDOS = 10;   // los mundos 21 a 30 (índices 20 a 29)
  const PAGA = Object.freeze({ moneda: 10, premio: 100 });   // monedas por cada moneda escondida · el premio de Lola con las 10
  const FRASE_ATRAPADO = '¡Sácame de aquí en el nivel 7!';
  const FRASES = Object.freeze(['¡Gracias por sacarme!', '¡Este mundo mola!', '¡Vamos a por el jefe!']);
  const esPixel = m => Number.isInteger(m) && m >= PRIMERO && m < PRIMERO + MUNDOS;
  // los huecos del camino con adorno (los de PP_YOSHI.adorno: 2 de cada 5) donde cabe la moneda: ni el primero ni el último nivel
  const huecos = N => { const l = []; for (let i = 2; i <= N - 2; i++) if (i % 5 === 1 || i % 5 === 3) l.push(i); return l; };
  // el hueco de la moneda escondida del mundo m (siempre el mismo), o -1 si no es un mundo píxel o el camino es muy corto
  function sitioMoneda(m, N) {
    const l = huecos(N);
    return esPixel(m) && l.length ? l[(m * 3 + 1) % l.length] : -1;
  }
  // lo guardado: { vistas: [mundos], premio: bool }; algo roto o vacío empieza de cero
  function limpia(est) {
    const vistas = est && Array.isArray(est.vistas) ? [...new Set(est.vistas.filter(esPixel))].sort((a, b) => a - b) : [];
    return { vistas, premio: !!(est && est.premio) };
  }
  const encontrada = (est, m) => limpia(est).vistas.includes(m);
  // coges la moneda del mundo m: la cuenta nueva, cuántas llevas, y si toca ahora el premio de las 10 (una sola vez)
  function coge(est, m) {
    const e = limpia(est);
    if (!esPixel(m) || e.vistas.includes(m)) return { nueva: false, est: e, n: e.vistas.length, premio: false };
    const vistas = [...e.vistas, m].sort((a, b) => a - b), premio = vistas.length >= MUNDOS && !e.premio;
    return { nueva: true, est: { vistas, premio: e.premio || premio }, n: vistas.length, premio };
  }
  // la frase número k del compañero: sin rescatar, siempre la de que lo saques; rescatado, las de gracias, una tras otra
  const frase = (rescatado, k) => (rescatado ? FRASES[((k % FRASES.length) + FRASES.length) % FRASES.length] : FRASE_ATRAPADO);
  // las lucecitas del nivel ganado i a la hora t: 3 cuadraditos alrededor, que se encienden por turnos a saltos (estilo píxel).
  // Devuelve [{ dx, dy, lado }] de las encendidas ahora (respecto al centro del nivel)
  const LUCES = Object.freeze([[-54, -42, 10], [52, -32, 8], [-42, 46, 8]]);
  function luces(i, t) {
    const paso = Math.floor(t * 3) + i * 2;
    return LUCES.filter((_, j) => (paso + j) % 3 !== 0).map(([dx, dy, lado]) => ({ dx, dy, lado }));
  }
  // los cuadraditos que saltan al reventar algo: dónde está el número j de n a los `pasa` segundos (cae con gravedad), o null si ya se fue
  const VIDA = 0.6;
  function cuadradito(j, n, pasa) {
    if (pasa < 0 || pasa >= VIDA) return null;
    const a = (j / n) * Math.PI * 2, v = 120 + (j % 3) * 50;
    return { dx: Math.cos(a) * v * pasa, dy: (Math.sin(a) * v - 120) * pasa + 400 * pasa * pasa, alfa: 1 - pasa / VIDA };
  }
  return { PRIMERO, MUNDOS, PAGA, FRASE_ATRAPADO, FRASES, VIDA, esPixel, huecos, sitioMoneda, limpia, encontrada, coge, frase, luces, cuadradito };
})());
if (typeof module !== 'undefined') module.exports = PP_CAMINO_VIDA_R;

;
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

;
// Fans of Pop · FICHA DE NIVEL, la regla (tarea 447, Pepins 30-11-2026): dónde se coloca la cámara del camino, qué pasa al tocar un
// nivel (abierto: su ficha; cerrado: un aviso), cuándo sale el botón MI NIVEL, qué objetivo enseña la ficha y qué ficha se abre sola
// tras ¡SIGUIENTE!. Dominio puro: recibe números y devuelve decisiones; lo conecta js/comun/mundos/ficha-nivel.js.
'use strict';
const PP_FICHA_REGLA = (() => {
  // tu nivel en un mundo de N niveles donde vas por `va` (N o más: el mundo está acabado y se mira el último)
  const tuNivel = (va, N) => Math.max(0, Math.min(va, N - 1));
  // la cámara al entrar en el camino: un nivel por debajo del tuyo, y sube sola hasta él
  function camara(va, N) { const obj = tuNivel(va, N); return Object.freeze({ cam: Math.max(0, obj - 1), obj }); }
  // tocar el nivel i: hasta el tuyo, su ficha; más allá, cerrado
  const toque = (i, va) => (i <= va ? 'ficha' : 'cerrado');
  // MI NIVEL: hacia dónde queda tu nivel si su burbuja (altura y) está fuera de la franja visible [arriba, abajo]; null si se ve
  function miNivel(y, arriba, abajo) { if (y < arriba) return 'arriba'; if (y > abajo) return 'abajo'; return null; }
  // lo que pide el nivel d (de ppNivel): un duelo contra su rival, o hacer pop en todas con `toques`; `amigo` si hay uno atrapado.
  // `extra`: los toques que se suman al empezar (racha y Nubecita, ppMargenAlEmpezar), salvo en los tutoriales y en Pesadilla
  function objetivo(d, primera, extra = 0) {
    if (d.nim) return Object.freeze({ tipo: 'duelo', rival: d.nim.rival });
    const mas = d.tutorial || d.lo ? 0 : extra;
    return Object.freeze({ tipo: 'pop', toques: d.limite + mas, amigo: !!(primera && d.amigos) });
  }
  // tras ¡SIGUIENTE!, la ficha del nivel que te toca en ese mundo; ninguna si ya lo tienes acabado
  const tras = (va, N) => (va < N ? va : null);
  return Object.freeze({ tuNivel, camara, toque, miNivel, objetivo, tras });
})();
if (typeof module !== 'undefined') module.exports = PP_FICHA_REGLA;

;
// Fans of Pop · FICHA DE NIVEL (tarea 447, Pepins 30-11-2026; ADR 253, boceto B «con tu equipo»): tocar un nivel del camino ya no
// entra directo, abre su ficha (nivel, mundo, estrellas, objetivo, tu equipo, ¡JUGAR! y AHORA NO). Además, el camino se coloca en tu
// nivel cada vez que llegas a él, sale el botón MI NIVEL si te alejas, un nivel cerrado avisa de cuál pasar antes y ¡SIGUIENTE! deja
// abierta la ficha del nivel que toca. Siempre activo (flag retirado el 01-12-2026).
// Las decisiones son de js/comun/mundos/ficha-nivel-reglas.js; aquí, la ventana y lo que se pinta en el lienzo del camino (js/comun/camino/mapa.js), en un solo
// objeto PP_FICHA que usan mapa.js (alCamino, toca, pintaMapa), pase.js (toma, abreSiguiente) y primeros-pasos-juego.js (siguiente).
'use strict';
const PP_FICHA = (() => {
  const R = PP_FICHA_REGLA, AVISO_S = 1.8;   // lo que dura el aviso de un nivel cerrado
  const estado = { pendiente: false, aviso: null, t: 0 };

  /* ---------- la ventana ---------- */
  function objetivoHtml(ob) {
    const et = `<span class="pp-ficha-et">${tr('OBJETIVO')}</span>`;
    if (ob.tipo === 'duelo') return et + `<b>${tr('Duelo contra {n}', { n: tr(ppSlimeDe(ob.rival).nombre) })}</b><em class="pp-ficha-chica">${tr('¡Pierde quien haga pop en la última!')}</em>`;
    return et + `<b>${tr('Haz pop en todas las burbujas')}</b><em>${tr('en {n} toques', { n: ob.toques })}</em>`
      + (ob.amigo ? `<span class="pp-ficha-amigo">${tr('¡Y rescata al amigo atrapado!')}</span>` : '');
  }
  // tu equipo en ese nivel, solo si actúa: en Pesadilla (si descansan) no sale
  function equipo(ids) {
    if (!ids.length) return null;
    const caja = document.createElement('div'), fila = document.createElement('div');
    caja.className = 'pp-ficha-equipo'; fila.className = 'pp-ficha-fila';
    caja.innerHTML = `<span class="pp-ficha-et pp-ficha-et-eq">${tr('Tu equipo')}</span>`;
    for (const id of ids) fila.appendChild(ppCompMini(id, 68));
    caja.appendChild(fila);
    return caja;
  }
  const equipoQueActua = d => (d.lo && ppHabDescansan() ? [] : ppEquipoNivel(d).filter(Boolean));
  function ventana(g, dif) {
    const d = ppNivel(g, dif), ids = equipoQueActua(d), est = ppEstDe(dif)[g] || 0;
    const extra = ppRachaToques() + (ids.includes('nubecita') && !ppPulsarActivo(d) ? ppFxDe('nubecita').extra : 0);   // como ppMargenAlEmpezar (js/comun/partida/partida.js)
    const ob = R.objetivo(d, ppEsPrimeraVez(g, dif), extra);
    const t = ppAbre(`<h2>${ppTituloNivel(d, g, dif)}</h2><p class="pp-sub pp-ficha-mundo">${tr(PP_MUNDOS[d.mundo].nombre)}</p>`
      + ppEstrellasHtml(est) + `<div class="pp-ficha-obj">${objetivoHtml(ob)}</div>`);
    t.classList.add('pp-ficha');
    const eq = equipo(ids);
    if (eq) t.appendChild(eq);
    t.appendChild(ppBoton(tr('¡JUGAR!'), 'pp-btn', () => { ppCierra(); ppEntra(g, dif); }));
    t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra));
  }

  /* ---------- lo que se engancha al camino ---------- */
  // al llegar al camino (ppIrA): la cámara vuelve a tu nivel
  function alCamino() { PP_MAPA.cam = null; }
  // tocar la burbuja de un nivel (ppMapaArriba): su ficha o el aviso de cerrado
  function toca(nd) {
    if (nd.cerrado) { play('ppDano'); estado.aviso = { i: nd.i, desde: estado.t }; return; }
    play('ppNodo'); ventana(nd.g, nd.dif);
  }
  // ¡SIGUIENTE! tras ganar: al camino, con la ficha del nivel que toca pendiente
  function siguiente() { estado.pendiente = true; ppAlCamino(); }
  // ppAlLlegarAlCamino la recoge al llegar, y se gasta aunque salga antes otra cosa, para que no aparezca más tarde
  function toma() { const hay = estado.pendiente; estado.pendiente = false; return hay; }
  // la ficha del nivel que toca en el mundo que se ve; false si ese mundo ya está acabado (tras un jefe manda su ¡VAMOS!)
  function abreSiguiente() {
    const m = PP_MAPA.m, dif = PP_MAPA.dif;
    if (m === null) return false;
    const i = R.tras(ppVaPor(m, dif), PP_MUNDOS[m].niveles);
    if (i === null) return false;
    ventana(ppInicioMundo(m) + i, dif);
    return true;
  }

  /* ---------- en el lienzo del camino (ppPintaMapa) ---------- */
  // el botón MI NIVEL, centrado sobre la barra de abajo, con su flechita hacia donde queda tu nivel
  function botonMiNivel(c, lado, tuyo, y) {
    const w = 250, h = 66, x = 270;
    c.save();
    c.fillStyle = '#11807a'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2 + 6, w, h, 33); c.fill();
    const gr = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#8eeee4'); gr.addColorStop(1, '#22b8b0');
    c.fillStyle = gr; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 33); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#11807a'; c.stroke();
    ppTexto(c, tr('MI NIVEL'), x - 20, y + 1, 32, '#fff', 'center', '#11807a');
    const fx = x + 86, s = lado === 'arriba' ? -1 : 1;
    c.beginPath(); c.moveTo(fx - 11, y - 6 * s); c.lineTo(fx + 11, y - 6 * s); c.lineTo(fx, y + 8 * s); c.closePath();
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#11807a'; c.stroke();
    c.restore();
    PP_BOTONES_MAPA.push({ caja: [x - w / 2, y - h / 2, w, h], f: () => { PP_MAPA.obj = tuyo; } });
  }
  // el aviso de un nivel cerrado: un cartelito encima de su burbuja, que tiembla al salir y se va solo
  function pintaAviso(c, t, tuyo) {
    const a = estado.aviso;
    if (!a) return;
    const pasa = t - a.desde;
    if (pasa > AVISO_S || pasa < 0) { estado.aviso = null; return; }
    const [nx, ny] = ppNivelPos(a.i), tiembla = pasa < 0.3 ? Math.sin(pasa * 60) * 6 : 0, x = clamp(nx, 180, 360) + tiembla, y = ny - 92;
    c.save(); c.globalAlpha = Math.min(1, (AVISO_S - pasa) * 3);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 170, y - 30, 340, 60, 30); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#ff6ec7'; c.stroke();
    ppTexto(c, tr('Antes, pasa el nivel {n}', { n: tuyo + 1 }), x, y + 1, 28, '#c43a84', 'center', '#fff');
    c.restore();
  }
  // i: { m, inicio, va, N, abajo (donde empieza la barra de abajo) }
  function pintaMapa(c, t, i) {
    estado.t = t;
    const tuyo = R.tuNivel(i.va, i.N);
    pintaAviso(c, t, i.inicio + tuyo);
    const lado = R.miNivel(ppNivelPos(tuyo)[1], ppDifAbierto(i.m) ? 200 : 140, i.abajo);
    if (lado) botonMiNivel(c, lado, tuyo, i.abajo - 50);
  }
  return Object.freeze({ estado, alCamino, toca, siguiente, toma, abreSiguiente, pintaMapa });
})();

;
// Fans Of · SALAS con amigos, comunes a todos los juegos: código de 4 letras, enlace para compartir (?sala=CODIGO) y un canal en directo para la partida.
// Es el sistema de salas de Rouflage (games/rouflage/js/comun/red/pvp-red.js) hecho común; el servidor está en servidor/89-salas.sql (salas_crear, salas_unirse, salas_estado, salas_poner, salas_salir).
// La sala vive mientras alguno de sus jugadores siga dentro (señal cada 2 s); quien se va puede volver con el código. El anfitrión es el de menor orden que sigue ahí.
// No se carga sola: cada juego que la usa la pide en su lista (NUCLEO.juego({ despues: ['../../core/js/sistema/salas.js', ...] })). Necesita la cuenta de core (CUENTA) y una cuenta vinculada.
// SALAS.red(juego) da la red del servidor; con ?salas=local (solo para desarrollar), una de PRUEBAS entre pestañas del mismo navegador, sin servidor ni cuenta.
// Una red: crear(max, misDatos) y unirse(codigo, misDatos) → Promise<sala>; seguir(aviso) avisa con la sala cada vez que cambia; misDatos(d) cambia los tuyos;
// poner(d, empezar) (anfitrión) cambia los de la sala o la arranca; salir(); canal(alMensaje, alEstado) → { enviar(d), cerrar() }.
// sala = { sala, codigo, max, estado: 'espera'|'jugando', datos, anfitrion, jugadores: [{ orden, nombre, datos, vivo, yo }] }.
'use strict';
const SALAS = (() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // pública: la seguridad la ponen las funciones del servidor
  const LATIDO = 2000;
  const local = () => /[?&]salas=local/.test(location.search) && (typeof NUCLEO === 'undefined' || NUCLEO.desarrollo || NUCLEO.alfa);
  // ¿se puede jugar en línea? (cuenta vinculada, no invitado)
  const puede = () => local() || (typeof CUENTA !== 'undefined' && CUENTA.activa && !CUENTA.invitado);
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /cuenta_no_vinculada|sin_sesion/.test(m) ? 'Para jugar con amigos entra con tu cuenta.'
      : /could not find|schema cache|PGRST202|HTTP 404/i.test(m) ? 'Las salas con amigos todavía no están abiertas en el servidor. Pronto.'
      : /refresh|jwt|token/i.test(m) ? 'Tu sesión ha caducado: vuelve a abrir el juego.'
      : /codigo_no_valido/.test(m) ? 'Ese código no existe o la sala ya se cerró.' : /sala_llena/.test(m) ? 'La sala está llena.'
      : /sala_empezada/.test(m) ? 'Esa partida ya empezó.' : /faltan_jugadores/.test(m) ? 'Hacen falta al menos dos personas para empezar.'
      : /no_eres_anfitrion/.test(m) ? 'Solo el anfitrión puede hacer eso.' : /demasiadas_salas/.test(m) ? 'Ya estás en demasiadas salas.' : 'Necesitas conexión para jugar con amigos.';
  };
  // el enlace para compartir y el código que trae la dirección
  const enlace = codigo => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('sala', codigo); if (local()) u.searchParams.set('salas', 'local'); return u.toString(); };
  const codigoUrl = () => { const m = /[?&]sala=([A-Za-z]{4})\b/.exec(location.search); return m ? m[1].toUpperCase() : null; };
  const quitaCodigoUrl = () => { try { const u = new URL(location.href); u.searchParams.delete('sala'); history.replaceState(null, '', u.toString()); } catch (e) { /* da igual */ } };

  // ---------- el canal en directo (Supabase Realtime, protocolo Phoenix), como el de Rouflage ----------
  function canalServidor(juego, sala, alMensaje, alEstado) {
    const topic = 'realtime:' + juego + '-sala-' + sala;
    let ws = null, ref = 0, vivo = true, unido = false, reintentos = 0, cola = [];
    const manda = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(Object.assign({ ref: String(++ref) }, o))); };
    const abre = () => {
      if (!vivo) return;
      unido = false;
      ws = new WebSocket(SERVIDOR.replace('https', 'wss') + '/realtime/v1/websocket?apikey=' + CLAVE + '&vsn=1.0.0');
      ws.onopen = () => { reintentos = 0; manda({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } } }); };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (err) { return; }
        if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && !unido) { unido = m.payload && m.payload.status === 'ok'; if (unido) { for (const d of cola) manda(d); cola = []; if (alEstado) alEstado('unido'); } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'r') alMensaje(m.payload.payload);
      };
      ws.onclose = () => { unido = false; if (!vivo) return; if (alEstado) alEstado('cortado'); if (reintentos++ < 6) setTimeout(abre, 400 * reintentos); else if (alEstado) alEstado('perdido'); };
      ws.onerror = () => { /* onclose se encarga */ };
    };
    abre();
    const latido = setInterval(() => manda({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
    return {
      enviar(datos) { const d = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'r', payload: datos } }; if (unido) manda(d); else if (cola.length < 40) cola.push(d); },
      cerrar() { vivo = false; clearInterval(latido); try { if (ws) { manda({ topic, event: 'phx_leave', payload: {} }); ws.close(); } } catch (e) { /* ya cerrado */ } },
    };
  }

  // ---------- la red del servidor ----------
  function redServidor(juego) {
    let sala = null, mios = null, tic = null, aviso = null;
    const rpc = (n, c) => CUENTA.rpc(n, c);
    const toma = r => { if (r && r.sala) { sala = r; if (aviso) aviso(r); } return r; };
    const sondeo = async () => {
      if (!sala) return;
      try { const r = await rpc('salas_estado', { p_sala: sala.sala, p_datos: mios }); mios = null; if (!sala) return; if (r && r.sala) toma(r); else { sala = null; if (aviso) aviso(null, new Error('codigo_no_valido')); return; } }
      catch (e) { /* un corte: se reintenta en el siguiente latido */ }
      tic = setTimeout(sondeo, LATIDO);
    };
    const entra = r => { toma(r); clearTimeout(tic); tic = setTimeout(sondeo, LATIDO); return r; };
    return {
      crear: (max, d) => rpc('salas_crear', { p_juego: juego, p_max: max, p_datos: d || {} }).then(entra),
      unirse: (codigo, d) => rpc('salas_unirse', { p_juego: juego, p_codigo: String(codigo).toUpperCase(), p_datos: d || {} }).then(entra),
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; clearTimeout(tic); tic = setTimeout(sondeo, 50); },
      poner: (d, empezar) => rpc('salas_poner', { p_sala: sala.sala, p_datos: d || {}, p_empezar: !!empezar }).then(toma),
      salir() { const s = sala; sala = null; aviso = null; clearTimeout(tic); if (s) rpc('salas_salir', { p_sala: s.sala }).catch(() => { /* da igual */ }); },
      canal: (alMensaje, alEstado) => canalServidor(juego, sala.sala, alMensaje, alEstado),
      get sala() { return sala; },
    };
  }

  // ---------- pruebas: pestañas del mismo navegador (BroadcastChannel). Cada pestaña anuncia sus datos; la que entró antes y sigue es el anfitrión y anuncia los de la sala ----------
  function redLocal(juego) {
    let id = Math.random().toString(36).slice(2, 8), t0 = Date.now();
    let bc = null, codigo = null, max = 2, mios = {}, datos = {}, estado = 'espera', aviso = null, tic = null, sala = null, host = null;
    const vistos = new Map();   // id → { t0, datos, visto }
    const calcula = () => {
      for (const [k, v] of vistos) if (k !== id && Date.now() - v.visto > 2500) vistos.delete(k);
      vistos.set(id, { t0, datos: mios, visto: Date.now() });
      const lista = [...vistos.entries()].sort((a, b) => a[1].t0 - b[1].t0 || (a[0] < b[0] ? -1 : 1)); host = lista[0][0];
      sala = { sala: 'local-' + codigo, juego, codigo, max, estado, datos, anfitrion: lista[0][0] === id,
        jugadores: lista.map(([k, v]) => ({ orden: v.t0, nombre: 'Pestaña ' + k.slice(0, 3).toUpperCase(), datos: v.datos, vivo: true, yo: k === id })) };
      return sala;
    };
    const anuncia = () => { if (!bc) return; const s = calcula(); bc.postMessage({ t: 'yo', id, t0, datos: mios }); if (s.anfitrion) bc.postMessage({ t: 'sala', id, datos, estado, max }); if (aviso) aviso(s); };
    const abre = (c, d) => {
      codigo = c; mios = d || {}; t0 = Date.now();
      // al recargar la pestaña se vuelve con el mismo sitio (como en el servidor, donde manda la cuenta)
      const k = 'fansof-salas-' + juego + '-' + c; try { const g = JSON.parse(sessionStorage.getItem(k) || 'null'); if (g) { id = g.id; t0 = g.t0; } else sessionStorage.setItem(k, JSON.stringify({ id, t0 })); } catch (e) { /* sin guardar */ }
      bc = new BroadcastChannel('fansof-salas-' + juego + '-' + c);
      bc.onmessage = e => {
        const m = e.data; if (!m) return;
        if (m.t === 'yo') vistos.set(m.id, { t0: m.t0, datos: m.datos, visto: Date.now() });
        else if (m.t === 'sala' && m.id !== id && (calcula(), host === m.id)) { datos = m.datos; estado = m.estado; max = m.max; }
        else if (m.t === 'canal' && canalLocal) canalLocal(m.d);
      };
      clearInterval(tic); tic = setInterval(anuncia, 700); anuncia();
    };
    let canalLocal = null;
    return {
      crear(n, d) { max = n; abre(String.fromCharCode(...[0, 0, 0, 0].map(() => 65 + Math.floor(Math.random() * 26))), d); return Promise.resolve(sala); },
      unirse(c, d) {
        abre(String(c).toUpperCase(), d);
        return new Promise((ok, mal) => setTimeout(() => {
          const s = calcula(), yo = s.jugadores.find(j => j.yo);
          if (s.jugadores.length < 2) { this.salir(); mal(new Error('codigo_no_valido')); } else if (s.jugadores.indexOf(yo) >= max) { this.salir(); mal(new Error('sala_llena')); } else ok(s);
        }, 1600));
      },
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; anuncia(); },
      poner(d, empezar) {
        if (!calcula().anfitrion) return Promise.reject(new Error('no_eres_anfitrion'));
        if (empezar && sala.jugadores.length < 2) return Promise.reject(new Error('faltan_jugadores'));
        datos = Object.assign({}, datos, d || {}); if (empezar) estado = 'jugando'; anuncia(); return Promise.resolve(sala);
      },
      salir() { clearInterval(tic); aviso = null; canalLocal = null; try { if (bc) bc.close(); } catch (e) { /* ya cerrado */ } bc = null; sala = null; vistos.clear(); },
      canal(alMensaje, alEstado) { canalLocal = alMensaje; if (alEstado) setTimeout(() => alEstado('unido'), 0); return { enviar: d => { if (bc) bc.postMessage({ t: 'canal', d }); }, cerrar: () => { canalLocal = null; } }; },
      get sala() { return sala; },
    };
  }

  return { red: juego => (local() ? redLocal(juego) : redServidor(juego)), puede, local, errorTexto, enlace, codigoUrl, quitaCodigoUrl };
})();

;
// Fans Of · ENTREGA SEGURA para el canal en directo de las salas (añadido opcional de salas.js): los broadcast de Supabase no se confirman ni se guardan,
// así que si el otro está desconectado el mensaje se pierde. Aquí cada mensaje «seguro» lleva un número, el que lo recibe responde «visto» y quien lo
// mandó lo reenvía cada pocos segundos (y al volver a unirse) hasta que le llega ese «visto». Un repetido se confirma pero no se entrega dos veces.
// libreta() es el dominio puro (sin reloj ni DOM); canal(red, alMensaje, alEstado, opciones) lo une a red.canal de salas.js. Los mensajes sueltos pasan tal cual.
// Pruebas: tests/core/salas-entrega.test.mjs.
'use strict';
const SALAS_ENTREGA = (() => {
  const esN = n => Number.isInteger(n) && n > 0;
  const NADA = () => ({ dato: null, responde: null });

  // la cuenta de lo mandado y de lo recibido de un lado de la sala
  function libreta() {
    let n = 0;
    const pend = new Map();   // n → mensaje sin confirmar, en orden de envío
    const vistos = new Set();
    function llegaSeguro(m) {
      if (!esN(m.n)) return NADA();
      const nueva = !vistos.has(m.n);
      vistos.add(m.n);
      return { dato: nueva ? m.d : null, responde: { e: 'visto', n: m.n } };
    }
    return {
      sale(datos) { const m = { e: 'seguro', n: ++n, d: datos }; pend.set(m.n, m); return m; },
      llega(m) {
        if (m === null || m === undefined) return NADA();
        if (m.e === 'seguro') return llegaSeguro(m);
        if (m.e === 'visto') { pend.delete(m.n); return NADA(); }
        return { dato: m, responde: null };
      },
      pendientes: () => [...pend.values()],
    };
  }

  const RELOJ = { cada: (f, ms) => setInterval(f, ms), para: id => clearInterval(id) };

  // abre el canal base y le pone encima la libreta
  function canal(red, alMensaje, alEstado, { cada = 3000, reloj = RELOJ } = {}) {
    const lib = libreta();
    let base = null, vivo = true;
    const reenvia = () => { if (vivo && base) for (const m of lib.pendientes()) base.enviar(m); };
    const recibe = m => {
      const r = lib.llega(m);
      if (r.responde && base) base.enviar(r.responde);
      if (r.dato !== null && vivo) alMensaje(r.dato);
    };
    const estado = e => { if (e === 'unido') reenvia(); if (alEstado) alEstado(e); };
    base = red.canal(recibe, estado);
    const id = reloj.cada(reenvia, cada);
    return {
      enviar: d => base.enviar(d),
      enviarSeguro(d) { const m = lib.sale(d); base.enviar(m); },
      pendientes: () => lib.pendientes().length,
      cerrar() { vivo = false; reloj.para(id); base.cerrar(); },
    };
  }

  return { libreta, canal };
})();
if (typeof module !== 'undefined') module.exports = SALAS_ENTREGA;

;
// Fans of Pop · DUELO contra el CEO (fase 3 de la propuesta, 30-10-2026): el juego de verdad del pop-it, por turnos (es el «Nim»
// de los matemáticos, versión «pierde quien coge la última»). En tu turno revientas las burbujas que quieras, pero todas de la MISMA
// fila, y pulsas ¡LISTO!; luego le toca al CEO. Quien haga pop en la última, pierde burbuja.
// El CEO sabe la jugada perfecta, pero se equivoca a veces: empieza fallando mucho y, cada vez que le ganas, falla menos
// (SAVE.duelo.fallo, entre PP_CFG.duelo.fallo[0] y [1]). Cada victoria da monedas, las 5 primeras del día. No gasta corazones.
// Más adelante (fase 7) será PvP contra otra gente, con el CEO de reserva si no hay nadie en línea.
'use strict';
let PP_DUELO = null;   // { T, turno: 'yo' | 'ceo', fila, esta: [], fin: null | 'gana' | 'pierde', ultimo }
// un tablero de 6 filas de largos al azar (de 1 a 6), centradas: el arcoíris del pop-it
// espera (con su aviso) los dos fondos de la cortinilla contra el CEO y entonces corre `siga`: quien cierra una ventana antes de lanzar el duelo, o saca un
// aviso después, lo hace dentro de `siga` para no dejar una pantalla vacía ni un aviso sin duelo si el jugador cancela la espera
const ppDueloCeoCuando = siga => PP_CARGA.cuando(PP_CARGA.deFondos(ppCortFondos({ nim: { rival: 'ceo' } })), siga);
function ppNuevoDuelo() {
  if (PP_CARGA.espera(PP_CARGA.deFondos(ppCortFondos({ nim: { rival: 'ceo' } })), ppNuevoDuelo)) return;   // la cortinilla pinta tu panel y el del CEO: solo sus dos fondos (js/comun/partida/carga-dibujos.js)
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
  if (ppHabDPrevia()) ppHabCeoPrevia(PP_DUELO);   // Pellizco y Saque del equipo de Duelos (más abajo, con js/comun/nim/habilidades-duelo.js)
  else { ppDueloDiceQuien(PP_DUELO); if (PP_DUELO.turno === 'ceo') setTimeout(ppTurnoCeo, 1100); }
}
// quién empieza, como en los niveles con duelo y contra gente (tarea 511): «¡Empiezas tú!» o «¡Empieza el CEO!»
function ppDueloDiceQuien(D) {
  if (D.turno === 'yo') ppFlota(tr('¡Empiezas tú!'), 270, 240, '#ffd64a');
  else if (D.turno === 'ceo') ppFlota(tr('¡Empieza el CEO!'), 270, 240, '#ff8a2a');
}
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
  const D = PP_DUELO; if (ppHabDQuitaToque(D, i)) return;   // el Pellizco antes del primer turno (js/comun/nim/habilidades-duelo.js)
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
    ppPvpResultado(res);   // para el ranking «Contra gente», comprobado por el servidor (js/modos/duelo/pvp.js, tarea 697)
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
    t.appendChild(ppBoton(tr('¡OTRO DUELO!'), 'pp-btn', () => ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); })));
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
  const D = PP_DUELO, T = D.T, g = ppGeom(T.n), M = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js)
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
  const quedan = D.pvp ? ppPvpQuedan(D) : null;   // contra gente, los últimos segundos del turno (js/modos/duelo/pvp.js, tarea 694)
  if (quedan === null) ppTextoCabe(c, txt, 265, 126, 40, 165, D.turno === 'yo' ? '#ffd64a' : '#fff', '#7a4a8a');
  else ppTextoCabe(c, tr('{t} · {s} s', { t: txt, s: quedan }), 265, 126, 40, 165, '#ff6e6e', '#7a4a8a');
}
// abajo del tablero: la fila en la que estás jugando, marcada, y la regla
function ppPintaPieDuelo(c, D, g, t) {
  if (D.fila !== null && !D.fin) {
    c.save(); c.lineWidth = 6; c.strokeStyle = D.turno === 'yo' ? '#ffd64a' : '#8a8aa8'; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
    c.beginPath(); c.roundRect(g.x - 6, g.y + D.fila * g.celda + 2, g.lado + 12, g.celda - 4, g.celda / 2); c.stroke(); c.restore();
  }
  ppReglaDuelo(c, g.y + g.lado + 44, 30, '#fff', '#c43a84');   // en dos líneas y grande (tarea #129; js/comun/nim/nimnivel.js)
}
// Pellizco y Saque del equipo de Duelos en el duelo contra el CEO (lo llama ppDueloEmpieza; el resto, en js/comun/nim/habilidades-duelo.js): sin Saque, empieza quien tocó al azar
function ppHabCeoPrevia(D) {
  const azar = D.turno; D.turno = 'espera'; ppDueloBoton();
  D.previa = { T: D.T, natural: () => (azar === 'ceo' ? 'rival' : 'yo'), empieza: quien => ppHabCeoTurno(D, quien) };
  ppHabDPreviaSigue(D.previa);
}
function ppHabCeoTurno(D, quien) {
  D.previa = null;
  if (PP_DUELO !== D || D.fin) return;
  D.turno = quien === 'rival' ? 'ceo' : 'yo'; ppDueloBoton(); ppDueloDiceQuien(D);
  if (D.turno === 'ceo') setTimeout(ppTurnoCeo, 1100);
}
// el puerto del modo duelo (js/comun/pantallas/modos.js): su tablero y cómo va, para el medidor de fps y los ataques; su botón de salir de la
// pausa; y retar a un amigo y los retos que trae el latido (js/modos/duelo/amigos-reto.js)
PP_MODOS.apunta('duelo', {
  tablero: () => PP_DUELO && PP_DUELO.T,
  estado: T => ({ fin: PP_DUELO.fin || null, empezado: T.pops > 0 }),
  salir: () => ppSalDuelo(),
  textoSalir: () => tr('Salir del duelo'),
  retar: (codigo, nombre) => ppAmigosRetar(codigo, nombre),
  retos: lista => ppAmigosRetos(lista),
});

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
// Fans of Pop · REGLAS PURAS del duelo contra gente: qué jugada vale y quién pierde por tiempo, por ausencia o por salir de la app. Sin reloj (el tiempo
// entra como número en ms), sin DOM ni red. jugada(T, celdas) valida una jugada recibida; reloj/quedan/alVolver miden los topes y pausaLola para tu reloj mientras habla Lola; mensajeFin/leeFin son el aviso
// con el que quien pierde se lo dice al rival para que gane él y no ganen los dos. Pruebas: tests/pop/modos/duelo/pvp-reglas.test.mjs.
'use strict';
const PP_PVP_REGLAS = (() => {
  const MOTIVOS_FIN = ['tiempo', 'fuera', 'ultima', 'perdiste'];   // 'perdiste': quien gana por tiempo o ausencia del otro se lo dice

  const celdaBuena = (T, i) => Number.isInteger(i) && i >= 0 && i < T.n * T.n && T.mask[i] === 1 && T.up[i] === 1;

  // ¿vale esta jugada? Todas las celdas distintas, del tablero, con mask y up a 1 y en la misma fila
  function jugada(T, celdas) {
    if (!Array.isArray(celdas) || !celdas.length) return { ok: false, motivo: 'vacia' };
    if (new Set(celdas).size !== celdas.length || !celdas.every(i => celdaBuena(T, i))) return { ok: false, motivo: 'no_vale' };
    const fila = Math.floor(celdas[0] / T.n);
    if (!celdas.every(i => Math.floor(i / T.n) === fila)) return { ok: false, motivo: 'dos_filas' };
    return { ok: true, celdas, fila };
  }

  // qué pasa ahora: 'pierdo_tiempo' | 'rival_ido' | 'rival_tiempo' | 'sigue'
  function reloj(estado, ahora, topes) {
    const enTurno = ahora - estado.desdeTurno;
    if (estado.turno === 'yo' && enTurno >= topes.turno) return 'pierdo_tiempo';
    if (ahora - estado.ultimaSenal >= topes.ausente) return 'rival_ido';
    if (estado.turno === 'rival' && enTurno >= topes.turno + topes.margen) return 'rival_tiempo';
    return 'sigue';
  }

  // mientras Lola explica en TU turno (un globo que se va solo, 3 a 8 s; tarea 885), tu reloj no corre: se le suma lo que pasó desde la última
  // mirada (previo), sin pasar de ahora y como mucho topes.pausa en todo el duelo. Ese tope es menor que el margen que te da el rival, así que su
  // reloj y el tuyo nunca discrepan en quién perdió. estado: { turno, desdeTurno, pausado }; devuelve el mismo estado con los dos números al día
  function pausaLola(estado, ahora, previo, habla, topes) {
    if (!habla || estado.turno !== 'yo') return estado;
    const suma = Math.max(0, Math.min(ahora - previo, ahora - estado.desdeTurno, topes.pausa - estado.pausado));
    return { ...estado, desdeTurno: estado.desdeTurno + suma, pausado: estado.pausado + suma };
  }

  // segundos enteros que le quedan al turno en curso (sin margen), nunca menos de 0
  const quedan = (estado, ahora, topes) => Math.max(0, Math.ceil((topes.turno - (ahora - estado.desdeTurno)) / 1000));

  // al volver a la app tras estar fuera
  const alVolver = (fueraMs, topes) => (fueraMs >= topes.fuera ? 'pierdo_fuera' : 'sigue');

  const mensajeFin = motivo => ({ t: 'fin', motivo });
  const leeFin = m => (m && m.t === 'fin' && MOTIVOS_FIN.includes(m.motivo) ? m.motivo : null);

  return { jugada, reloj, pausaLola, quedan, alVolver, mensajeFin, leeFin };
})();
if (typeof module !== 'undefined') module.exports = PP_PVP_REGLAS;

;
// Fans of Pop · DUELOS CONTRA GENTE (31-10-2026, Daniel: «un modo contra la gente, tus amigos, y al azar»). El mismo duelo de
// js/modos/duelo/duelo.js (pop-it por turnos, pierde quien revienta la última), pero contra otra persona, sobre las SALAS de core
// (core/js/sistema/salas.js, servidor/89-salas.sql):
// · RETAR A UN AMIGO: abres una sala y compartes su código de 4 letras o el enlace (?sala=CODIGO); tu amigo entra con él.
// · RIVAL AL AZAR: pop_buscar_rival (servidor/104) te mete en la sala de alguien que espera o abre una tuya. Si en
//   PP_PVP_ESPERA segundos no aparece nadie, juegas contra el CEO y el juego lo dice claro (nunca se hace pasar por una persona).
// El anfitrión reparte el tablero (las filas) y quién empieza; cada jugada viaja por el canal en directo de la sala. Si tu rival se
// va a mitad, ganas. Solo cuentas vinculadas (como las salas de los demás juegos).
// Tarea 694 (ADR 400): las jugadas van con entrega segura (core/js/sistema/salas-entrega.js: se reenvían hasta que el otro dice «visto») y las
// reglas de tiempo y ausencia son de js/modos/duelo/pvp-reglas.js con las cifras de PP_CFG.dueloGente (js/modos/duelo/ajustes-duelos.js): cada turno
// tiene un tope, el rival se da por ido tras un rato sin ninguna señal (latido por el canal) y quien vuelve a la app tras estar fuera demasiado pierde
// él y se lo dice al otro, para que nunca ganen los dos. Quien gana por tiempo o ausencia también se lo dice al otro («perdiste»).
// Cada móvil apunta en sus datos de la sala qué versión del duelo juega (PP_PVP_VERSION): contra uno de antes (sin ese dato, p. ej. la release
// mientras la alfa ya lleva esto) se juega como antes: jugadas sueltas, sin reloj y «se ha ido» con los 20 s de la sala.
'use strict';
const PP_PVP = { red: null, sala: null, buscando: null, espera: null, fueraDesde: null };
const PP_PVP_VERSION = 2;
const PP_PVP_DATOS = () => ({ pvp: PP_PVP_VERSION });   // lo que cada uno pone en sus datos de la sala
const PP_PVP_ESPERA = 25;   // segundos buscando rival antes de jugar contra el CEO
// el perfil del rival para el VS (js/comun/amigos/pvp-perfil.js, tarea #41): lo pide al servidor con la cuenta
const PP_PVP_PERFIL_SRV = PP_PVP_PERFIL.crea({ rpc: (nombre, cuerpo) => CUENTA.rpc(nombre, cuerpo), cat: PP_MI.cat });
// el VS lleva el panel de perfil de cada uno: el tuyo se espera antes de entrar (su fondo) y el del rival, cuando llega su perfil (ppPvpCortinilla)
const ppPvpFondosPide = () => PP_CARGA.deFondos([PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat)]);
/* ---------- el menú de duelos ---------- */
function ppVentanaDuelos() {
  if (PP_CARGA.espera(ppPvpFondosPide(), ppVentanaDuelos)) return;
  ppPvpMandaPendientes();   // los resultados de duelos que no llegaron al servidor (tarea 697)
  const t = ppAbre(`<h2>${tr('Duelos')}</h2><p class="pp-sub">${tr('Por turnos, pop en una fila. ¡Pierde quien haga la última!')}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('CONTRA EL CEO'), 'pp-btn', () => ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); })));
  col.appendChild(ppBoton(tr('RIVAL AL AZAR'), 'pp-btn2 pp-rosa', ppPvpBuscar));
  col.appendChild(ppBoton(tr('RETAR A UN AMIGO'), 'pp-btn2 pp-social', ppPvpCrear));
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
    if (quedan <= 0) { ppPvpLimpia(); ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); ppFlota(tr('No hay nadie, ¡te reta el CEO!'), 270, 240, '#ff8a2a'); }); }
  }, 500);
  CUENTA.rpc('pop_buscar_rival', { p_datos: PP_PVP_DATOS() })
    .then(s => { if (PP_PVP.red !== red) return; red.seguir(ppPvpSala); return red.unirse(s.codigo, PP_PVP_DATOS()); })
    .catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- retar a un amigo ---------- */
// abre una sala nueva de 2 y, cuando está creada, llama a alCrear(s); lo usa también el reto desde Amigos (js/modos/duelo/amigos-reto.js)
function ppPvpAbreSala(alCrear) {
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  red.crear(2, PP_PVP_DATOS()).then(s => { if (PP_PVP.red === red) alCrear(s); })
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
  if (PP_CARGA.espera(ppPvpFondosPide(), () => ppPvpEntraCodigo(codigo))) return;
  if (SALAS.codigoUrl()) SALAS.quitaCodigoUrl();
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  ppAbre(`<h2>${tr('Entrando…')}</h2><p class="pp-codigo">${codigo}</p>`);
  red.unirse(codigo, PP_PVP_DATOS()).catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- la sala: empezar, jugadas y abandonos ---------- */
// cada vez que cambia la sala
function ppPvpSala(s) {
  if (!s) return;   // la sala ya no existe (se cerró mientras estabas fuera): el duelo lo acaban el latido o el aviso del rival
  PP_PVP.sala = s;
  const vivos = s.jugadores.filter(j => j.vivo), rival = s.jugadores.find(j => !j.yo);
  if (s.estado === 'espera' && s.anfitrion && vivos.length >= 2) {
    // el anfitrión reparte: 6 filas de largos al azar y quién empieza
    const filas = Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 6)), ordenes = s.jugadores.map(j => j.orden);
    PP_PVP.red.poner({ filas, empieza: ordenes[Math.floor(Math.random() * ordenes.length)] }, true).catch(() => {});
  }
  if (s.estado === 'jugando' && s.datos && s.datos.filas && !(PP_DUELO && PP_DUELO.pvp)) ppPvpEmpieza(s);
  // tu rival ha salido de la sala a propósito (ya no está en ella): ganas. Si solo calla (sin red, otra app), lo decide el latido (ppPvpMira);
  // contra un móvil de antes, como antes: más de 20 s sin dar señales a la sala
  const D = PP_DUELO;
  if (D && D.pvp && !D.fin && s.estado === 'jugando' && (!rival || (!D.pvp.nuevo && !rival.vivo))) ppPvpGana(tr('Tu rival se ha ido'));
}
function ppPvpEmpieza(s) {
  clearInterval(PP_PVP.espera);
  ppCierra();
  const yo = s.jugadores.find(j => j.yo), rival = s.jugadores.find(j => !j.yo);
  const n = 6, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  s.datos.filas.forEach((largo, y) => { const x0 = Math.floor((n - largo) / 2); for (let x = x0; x < x0 + largo; x++) { mask[y * n + x] = 1; need[y * n + x] = 1; } });
  const T = ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: true }, { equipo: [] });
  const ahora = Date.now();
  PP_DUELO = { T, turno: s.datos.empieza === yo.orden ? 'yo' : 'rival', fila: null, esta: [], fin: null,
    pvp: { nombre: (rival && rival.nombre) || tr('Tu rival'), canal: null, perfil: null, espera: [], desdeTurno: ahora, ultimaSenal: ahora, mirado: ahora, pausado: 0, tic: null,
      nuevo: !!(rival && rival.datos && rival.datos.pvp >= PP_PVP_VERSION) } };
  PP_DUELO.pvp.canal = SALAS_ENTREGA.canal(PP_PVP.red, m => ppPvpMensaje(m));   // los mensajes sueltos de un móvil de antes pasan tal cual
  if (PP_DUELO.pvp.nuevo) {
    PP_DUELO.pvp.tic = setInterval(ppPvpMira, PP_CFG.dueloGente.latido);
    PP_DUELO.pvp.ticLola = setInterval(ppPvpLolaMira, PP_CFG.dueloGente.lolaCada);   // el globo de Lola dura 3 a 8 s: el latido (5 s) no lo vería entero
    document.addEventListener('visibilitychange', ppPvpVisible); }
  ppPvpEmpiezaServidor(s);   // la pareja de este duelo, para el ranking (tarea 697)
  if (typeof ppAmigosConocido === 'function') ppAmigosConocido(s);   // sugeridos de la pestaña Amigos (js/modos/duelo/amigos-reto.js)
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
  if (rival) PP_PVP_PERFIL_SRV.rival(s.sala, rival.orden).then(p => {
    if (PP_DUELO !== D) return;
    D.pvp.perfil = p;
    // su panel cambia cuando su fondo está, sin aviso ni fallo (pideCallado): en pleno duelo no se tapa la partida ni se recarga la página; si no
    // llega, se queda el de por defecto. Llegue cuando llegue, vale mientras sigas en este duelo, aunque ya haya cambiado la pantalla
    PP_CARGA.pideCallado(PP_CARGA.deFondos([PP_PERFIL.fondoDe(p, PP_MI.cat)]), () => { if (PP_DUELO === D) panel.perfil = p; });
  });
}
// empieza de verdad (tras la cortinilla, si la hay): los tutoriales, quién empieza y las jugadas del rival que llegaron mientras tanto
function ppPvpArranca() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  ppTutorial('duelo'); ppTutorial('trucoNim');
  ppFlota(D.turno === 'yo' ? tr('¡Empiezas tú!') : tr('Empieza {n}', { n: D.pvp.nombre }), 270, 240, '#ffd64a');
  D.pvp.desdeTurno = Date.now();   // el reloj del primer turno empieza al acabar la cortinilla
  D.pvp.espera.splice(0).forEach(ppPvpMensaje);
}
// tu jugada, al pulsar ¡LISTO! (o al reventar la última, que pierdes)
function ppPvpManda(celdas) {
  const D = PP_DUELO; if (!D || !D.pvp || !D.pvp.canal) return;
  const m = { t: 'jugada', celdas };
  if (D.pvp.nuevo) D.pvp.canal.enviarSeguro(m); else D.pvp.canal.enviar(m);   // un móvil de antes no entiende la entrega segura
  D.pvp.desdeTurno = Date.now();
}
// la jugada del rival: sus burbujas se revientan una a una
function ppPvpMensaje(m) {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin || !m) return;
  D.pvp.ultimaSenal = Date.now();   // cualquier cosa que llega (también el latido) dice que tu rival sigue ahí
  if (m.t === 'latido') return;
  if (m.t === 'pegatina') { ppAdnRecibe(m); return; }   // una pegatina que lanza tu rival (js/modos/duelo/duelo-adornos.js)
  if (ppCortActiva()) { D.pvp.espera.push(m); return; }   // mientras tú ves la cortinilla, lo del rival espera (ppPvpArranca)
  const fin = PP_PVP_REGLAS.leeFin(m);
  if (fin === 'perdiste') { ppPvpFin('pierde', tr('¡Se acabó tu tiempo!')); return; }   // tu rival te dio por perdido (tiempo o ausencia)
  if (fin) { ppPvpFin('gana', fin === 'tiempo' ? tr('A tu rival se le acabó el tiempo') : tr('Tu rival se ha ido')); return; }
  if (m.t === 'jugada' && D.turno === 'rival') ppPvpJugadaRival(D, m.celdas);
}
// la jugada del rival, si vale (pvp-reglas.js: celdas vivas de una sola fila): sus burbujas se revientan una a una y luego te toca
function ppPvpJugadaRival(D, celdasMsg) {
  const r = PP_PVP_REGLAS.jugada(D.T, celdasMsg); if (!r.ok) return;
  D.fila = r.fila;
  r.celdas.forEach((i, k) => setTimeout(() => {
    if (PP_DUELO !== D || D.fin) return;
    if (ppDueloRevienta(i, 'rival')) { ppDueloFin('gana'); return; }
    if (k === r.celdas.length - 1) setTimeout(() => { if (PP_DUELO === D && !D.fin) { D.turno = 'yo'; D.fila = null; D.pvp.desdeTurno = Date.now(); ppDueloBoton(); play('ppPista'); } }, 400);
  }, 300 * (k + 1)));
}
/* ---------- el reloj: latido, tope del turno, ausencia y salir de la app (tarea 694) ---------- */
const ppPvpEstadoReloj = D => ({ turno: D.turno === 'yo' ? 'yo' : 'rival', desdeTurno: D.pvp.desdeTurno, ultimaSenal: D.pvp.ultimaSenal });
// cada PP_CFG.dueloGente.latido ms: tu señal al rival y mirar los topes (no corre durante la cortinilla; mientras habla Lola, ppPvpLolaMira)
function ppPvpMira() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  D.pvp.canal.enviar({ t: 'latido' });
  const ahora = Date.now();
  if (ppCortActiva()) { D.pvp.desdeTurno = ahora; return; }
  const que = PP_PVP_REGLAS.reloj(ppPvpEstadoReloj(D), ahora, PP_CFG.dueloGente);
  if (que === 'pierdo_tiempo') ppPvpPierde('tiempo', tr('¡Se acabó tu tiempo!'));
  else if (que === 'rival_ido') ppPvpGana(tr('Tu rival se ha ido'));
  else if (que === 'rival_tiempo') ppPvpGana(tr('A tu rival se le acabó el tiempo'));
}
// cada PP_CFG.dueloGente.lolaCada ms: el globo de Lola que se va solo (el tutorial del primer duelo) no gasta tu turno (pvp-reglas.js pausaLola, con su tope)
function ppPvpLolaMira() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  const ahora = Date.now(), previo = D.pvp.mirado; D.pvp.mirado = ahora;
  if (!ppCortActiva()) ppPvpPausaLola(D, ahora, previo);
}
function ppPvpPausaLola(D, ahora, previo) {
  const f = PP_LOLA.actual, habla = !!f && PP_LOLA_SOLA.seVaSola(f);   // aparcado por la cortinilla, actual es null
  const p = PP_PVP_REGLAS.pausaLola({ turno: D.turno, desdeTurno: D.pvp.desdeTurno, pausado: D.pvp.pausado }, ahora, previo, habla, PP_CFG.dueloGente);
  D.pvp.desdeTurno = p.desdeTurno; D.pvp.pausado = p.pausado;
}
// segundos que le quedan a TU turno, para la cabecera (js/modos/duelo/duelo.js); null si no hay que enseñarlos (aún no, o no es tu turno)
function ppPvpQuedan(D) {
  if (!D || !D.pvp || !D.pvp.nuevo || D.fin || D.turno !== 'yo' || ppCortActiva()) return null;
  const s = PP_PVP_REGLAS.quedan(ppPvpEstadoReloj(D), Date.now(), PP_CFG.dueloGente);
  return s <= PP_CFG.dueloGente.aviso ? s : null;
}
// el final que decide este móvil o que llega del otro
function ppPvpFin(res, txt) { const D = PP_DUELO; if (!D || D.fin) return; ppCortCancela(); ppFlota(txt, 270, 240, res === 'gana' ? '#ff8a2a' : '#ff6ec7'); ppDueloFin(res); }
// ganas por tiempo o ausencia del rival: se lo dices («perdiste») por si sigue ahí, para que no gane él también
function ppPvpGana(txt) {
  const D = PP_DUELO; if (!D || D.fin) return;
  if (D.pvp.nuevo) D.pvp.canal.enviarSeguro(PP_PVP_REGLAS.mensajeFin('perdiste'));
  ppPvpFin('gana', txt);
}
// pierdes tú (tiempo o fuera demasiado): se lo dices al rival con entrega segura para que gane él, y no los dos
function ppPvpPierde(motivo, txt) {
  const D = PP_DUELO; if (!D || D.fin) return;
  D.pvp.canal.enviarSeguro(PP_PVP_REGLAS.mensajeFin(motivo));
  ppPvpFin('pierde', txt);
}
// al volver a la app: si has estado fuera demasiado rato, pierdes tú (tu rival ya te habrá dado por ido o lo hará con tu aviso).
// Solo escucha mientras dura un duelo contra un móvil nuevo (lo pone ppPvpEmpieza y lo quita ppPvpLimpia)
function ppPvpVisible() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) { PP_PVP.fueraDesde = null; return; }
  if (document.hidden) { PP_PVP.fueraDesde = Date.now(); return; }
  const fuera = PP_PVP.fueraDesde === null ? 0 : Date.now() - PP_PVP.fueraDesde; PP_PVP.fueraDesde = null;
  if (PP_PVP_REGLAS.alVolver(fuera, PP_CFG.dueloGente) === 'pierdo_fuera') ppPvpPierde('fuera', tr('Has estado fuera demasiado rato'));
}
/* ---------- el resultado para el ranking (tarea 697, ADR 410) ---------- */
// La pestaña «Contra gente» del ranking cuenta solo las victorias que tu rival no discute (servidor/317-pop-duelos-comprobados.sql): al empezar el duelo
// se apunta la pareja en el servidor (pop_duelo_empieza) y al acabar, si ganaste o perdiste (pop_duelo_resultado). El resultado espera en
// SAVE.pvpPendientes hasta que el servidor contesta: un corte de red no lo pierde y se manda otra vez al abrir los duelos. Con las salas de pruebas
// (?salas=local) no hay nada que apuntar. Un fallo ya lo apunta CUENTA.rpc en errores_juego; un servidor de antes sin la función no es un fallo.
const PP_PVP_PENDIENTES_MAX = 10;
const ppPvpSinFuncion = e => /could not find|PGRST202|HTTP 404/i.test(String((e && e.message) || e));
const ppPvpConServidor = () => typeof CUENTA !== 'undefined' && !SALAS.local();
function ppPvpEmpiezaServidor(s) {
  if (!ppPvpConServidor() || !s || !s.sala) return;
  CUENTA.rpc('pop_duelo_empieza', { p_sala: s.sala }, ppPvpSinFuncion)
    .catch(() => { /* apuntado por CUENTA.rpc: al acabar, pop_duelo_resultado apunta la pareja si aún puede */ });
}
function ppPvpResultado(res) {
  const s = PP_PVP.sala; if (!ppPvpConServidor() || !s || !s.sala) return;
  SAVE.pvpPendientes = (SAVE.pvpPendientes || []).concat([{ sala: s.sala, gana: res === 'gana' }]).slice(-PP_PVP_PENDIENTES_MAX);
  ppGuarda(); ppPvpMandaPendientes();
}
// manda los resultados que esperan; el que el servidor contesta (bien o con su motivo) sale de la lista
function ppPvpMandaPendientes() {
  if (!ppPvpConServidor() || !CUENTA.activa) return;
  for (const p of (SAVE.pvpPendientes || []).slice()) {
    CUENTA.rpc('pop_duelo_resultado', { p_sala: p.sala, p_gana: p.gana }, ppPvpSinFuncion)
      .then(r => {
        SAVE.pvpPendientes = (SAVE.pvpPendientes || []).filter(x => x.sala !== p.sala); ppGuarda();
        if (r && r.ok) PP_RANK.datos = {};   // el ranking se vuelve a pedir con la cifra nueva
      })
      .catch(() => { /* sin red o servidor de antes: se queda en la lista para la próxima vez */ });
  }
}
function ppPvpLimpia() {
  clearInterval(PP_PVP.espera);
  if (PP_DUELO && PP_DUELO.pvp) { clearInterval(PP_DUELO.pvp.tic); clearInterval(PP_DUELO.pvp.ticLola); }
  document.removeEventListener('visibilitychange', ppPvpVisible); PP_PVP.fueraDesde = null;
  if (PP_DUELO && PP_DUELO.pvp && PP_DUELO.pvp.canal) PP_DUELO.pvp.canal.cerrar();
  if (PP_PVP.red) PP_PVP.red.salir();
  PP_PVP.red = null; PP_PVP.sala = null;
}

;
// Fans of Pop · RANKING MUNDIAL (31-10-2026, Daniel: «el mejor del mundo al Memoria, al modo normal, difícil…»), con el servidor
// (servidor/104-pop-ranking-y-rival.sql). Cuatro clasificaciones: la mejor ronda de MEMORIA, las ESTRELLAS del camino normal, las del
// DIFÍCIL y las victorias CONTRA GENTE (desde la tarea 697 las cuenta el servidor con el resultado de cada duelo: servidor/317-pop-duelos-comprobados.sql). Se suben solas (ppSubeMarcas) al acabar algo que
// pueda mejorarlas y al arrancar, con la cuenta de core (también la de invitado, sin pedir nada). En el ranking solo sale tu apodo.
'use strict';
const PP_RANK = { tab: 'estrellas', filtro: 'todo', datos: {}, subiendo: false };   // filtro: el de la pestaña «Estrellas»
const ppHayRanking = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
// tus marcas de ahora: las estrellas salen de tu récord por nivel (SAVE.mejor: 'd' delante = difícil, 'p' = pesadilla; reglas en js/comun/amigos/ranking-reglas.js).
// Suben también el difícil solo y la pesadilla sola (servidor/307-pop-ranking-por-dificultad.sql)
function ppMisMarcas() {
  const duelos = (SAVE.duelo ? SAVE.duelo.gan : 0) + (SAVE.pvp ? SAVE.pvp.gan : 0) + (SAVE.dueloNivel || 0), memoria = (SAVE.memoria && SAVE.memoria.marca) || 0;   // Memoria: solo rondas sin ayudas (tarea 439)
  return PP_RANKING_REGLAS.marcasConDificultad(SAVE.mejor, duelos, memoria);
}
function ppSubeMarcas() {
  if (!ppHayRanking()) return;
  PP_COMBO.sube();   // los puntos de combo de la semana van aparte (js/comun/combos/combos.js, tarea 396)
  if (PP_RANK.subiendo) return;
  const R = PP_RANKING_REGLAS, m = ppMisMarcas(), clave = R.claveSubida(m);
  if (clave === SAVE.marcasSubidas || !R.hayMarcas(m)) return;
  PP_RANK.subiendo = true;
  CUENTA.rpc('pop_marca', R.paramsMarca(m))
    .then(() => { SAVE.marcasSubidas = clave; ppGuarda(); PP_RANK.datos = {}; })
    .catch(e => { if (/marca_imposible/.test(String(e && (e.message || e)))) { SAVE.marcasSubidas = clave; ppGuarda(); } })
    .finally(() => { PP_RANK.subiendo = false; });
}
window.addEventListener('online', () => setTimeout(ppSubeMarcas, 1500));
// con los combos (js/comun/combos/combos.js, tarea 396), la pestaña «Combos»: los puntos de combo de esta semana. El reto del día ya no es una pestaña
// (tarea 411: «Hoy» parecía un ranking mundial roto): tiene su propia ventana, que se abre desde su tarjeta de Memoria
const PP_RANK_TABS = [['estrellas', 'Estrellas'], ['memoria', 'Memoria'], ['duelos', 'Contra gente']];   // «duelos»: las victorias contra gente que cuenta el servidor (tarea 697), no lo que manda el móvil
// «Estrellas» es el global con un filtro dentro (tarea 809, ADR 402); no hay pestaña «Difícil»
const ppRankTabs = () => [['combos', 'Combos'], ...PP_RANK_TABS];
// la tabla de pop_ranking y la unidad de la pestaña `tab`; la de «Estrellas», la del filtro elegido
function ppRankTabla(tab) {
  if (tab === 'estrellas') { const f = PP_RANKING_REGLAS.filtroDe(PP_RANK.filtro); return [f[2], tr(f[3])]; }
  return [tab === 'combos' ? 'combos:' + PP_COMBO.lunes() : tab, { estrellas: tr('estrellas'), memoria: tr('rondas'), combos: tr('puntos'), duelos: tr('victorias') }[tab]];   // el de la semana, con su lunes
}
// los botones del filtro de «Estrellas»: Todo, Fácil, Difícil y Pesadilla, con el estilo de las pestañas
function ppRankFiltro(t) {
  const caja = document.createElement('div'); caja.className = 'pp-tabs pp-rank-filtro';
  for (const [k, txt] of PP_RANKING_REGLAS.FILTROS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab' + (PP_RANK.filtro === k ? ' pp-on' : ''); b.textContent = tr(txt);
    b.onclick = () => { play('select'); PP_RANK.filtro = k; ppVentanaRanking(); }; caja.appendChild(b);
  }
  t.appendChild(caja);
}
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
  if (PP_RANK.tab === 'estrellas') ppRankFiltro(t);
  const caja = document.createElement('div'); caja.className = 'pp-ranking'; t.appendChild(caja);
  ppBotonVolver(t, ppCierra, { tema: 'ranking' });
  const [tabla, unidad] = ppRankTabla(PP_RANK.tab);
  const nota = PP_RANK.tab === 'combos' ? '<br>' + tr('COMBO x3 = 1 punto, x4 = 2… Se empieza de cero cada lunes.') : '';
  ppRankLista(caja, tabla, unidad, nota);
}
// el ranking del RETO DEL DÍA `dia` (js/modos/memoria/reto-dia.js; tarea 411): su propia ventana, con «Volver» a `volver`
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
// lo que se pide al servidor: el del reto del día, al modo Memoria (js/modos/memoria/reto-dia.js, por js/comun/pantallas/modos.js); el de combos, a js/comun/combos/combo-servidor.js; los demás, a pop_ranking
function ppRankPide(k) {
  const ok = r => { if (!r.ok) throw new Error(r.error); return r; };
  if (k.startsWith('combos:')) return PP_COMBO.ranking(k.slice(7)).then(ok);
  if (!k.startsWith('hoy:')) return CUENTA.rpc('pop_ranking', { p_tabla: k });
  return (PP_MODOS.pide('memoria', 'rankingDelDia', k.slice(4)) || Promise.resolve({ ok: false, error: 'sin_memoria' })).then(ok);   // sin Memoria, «no se ha podido cargar»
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
// Fans of Pop · MEMORIA, LA CANCIÓN DE CADA MUNDO (tarea de Daniel, 16-12-2026): cada pop que aciertas en tu turno toca la siguiente nota de una
// canción de dominio público, con el instrumento del mundo; la canción sigue de ronda en ronda y vuelve a empezar al acabar. Lo que se enseña
// (la melodía al azar, con la nota de cada burbuja) no cambia: solo suena distinto lo que aciertas. Dominio puro: notas MIDI y cuentas, sin reloj,
// azar, SAVE ni sonido. Lo usa js/modos/memoria/memoria.js (ppMemToque). Autores y fechas: docs/guia/juegos/pop/memoria.md.
'use strict';
const PP_CANCION_R = (() => {
  // el orden de la lista es el de los mundos: Sakura cae en el 1 y en el 8, el del koto; las demás rotan
  const CANCIONES = Object.freeze([
    Object.freeze({ id: 'jingle', nombre: 'Jingle Bells', notas: [76, 76, 76, 76, 76, 76, 76, 79, 72, 74, 76, 77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 79] }),
    Object.freeze({ id: 'sakura', nombre: 'Sakura', notas: [69, 69, 71, 69, 69, 71, 69, 71, 72, 71, 69, 71, 69, 65, 64] }),
    Object.freeze({ id: 'oda', nombre: 'Oda a la Alegría', notas: [76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 76, 74, 74] }),
    Object.freeze({ id: 'estrellita', nombre: 'Estrellita', notas: [72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72] }),
    Object.freeze({ id: 'fray', nombre: 'Fray Santiago', notas: [72, 74, 76, 72, 72, 74, 76, 72, 76, 77, 79, 76, 77, 79] }),
    Object.freeze({ id: 'elisa', nombre: 'Para Elisa', notas: [76, 75, 76, 75, 76, 71, 74, 72, 69] }),
    Object.freeze({ id: 'noche', nombre: 'Noche de Paz', notas: [79, 81, 79, 76, 79, 81, 79, 76, 86, 86, 83, 84, 84, 79, 81, 81, 84, 83, 81, 79, 81, 79, 76] }),
  ]);
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  // la canción del mundo m: rotan por orden
  const deMundo = m => CANCIONES[entero(m) % CANCIONES.length];
  // la frecuencia (Hz) de la nota número `paso` (cuenta desde 0; al acabar la canción vuelve a empezar)
  const nota = (cancion, paso) => 440 * 2 ** ((cancion.notas[entero(paso) % cancion.notas.length] - 69) / 12);
  return Object.freeze({ CANCIONES, deMundo, nota });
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
// `limpio`: sin seguir ni repetir melodía (para un duelo contra gente). `reto`: el reto del día (js/modos/memoria/reto-dia.js), { dia, azar }: la
// melodía sale de su azar con semilla (la misma para todos), siempre limpio, y al acabar cobra el reto y no el Memoria de siempre
function ppNuevaMemoria(mundo = SAVE.memoria.mundo || 0, dif = SAVE.memoria.dif, { limpio = false, reto = null } = {}) {
  if (PP_CARGA.espera(PP_CARGA.deMundo(mundo), () => ppNuevaMemoria(mundo, dif, { limpio, reto }))) return;   // fondo, flotantes y burbujas de su mundo (js/comun/partida/carga-dibujos.js)
  const T = ppMemTablero(mundo, 1);
  PP_MEM = { T, mundo, aj: PP_MEM_R.ajustesDe(PP_CFG.memoria, dif), limpio: limpio || !!reto, reto, azar: reto ? reto.azar : Math.random, seguido: false, ayudaEn: 0, pistas: 0, pistaRonda: 0, cobro: null, sec: [], paso: 0, fase: 'bien', reloj: 0.9, sigue: 0, espera: 0, luces: {}, brillos: {} };
  PP_MEM.cancion = PP_CANCION_R.deMundo(mundo); PP_MEM.cNota = 0;
  ppIrA('memoria'); ppFxEntraSala(T);
  ppTutorial(PP_MEM.aj.luces ? 'memoria' : 'memoriaDificil');   // sin luces (Difícil) no se ve hundirse: Lola lo explica (tarea 423)
  ppMemRonda();
}
// una ronda nueva: si toca, el tablero crece (la melodía pasa a las burbujas del mismo sitio); luego una burbuja más (nunca la
// misma dos veces seguidas, que no se ve) y Lola la enseña
function ppMemRonda() {
  const M = PP_MEM, r = M.sec.length + 1;
  let respiro = M.sec.length ? 0.7 : 1.1;   // un respiro antes de empezar a enseñar
  if (M.reto && M.sec.length) PP_RETO.ronda(M, M.sec.length);   // en el reto, cada ronda superada ya cuenta (js/modos/memoria/reto-dia.js)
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
function ppMemLuz(i, dur, ver = true, hz = 0) {
  const M = PP_MEM, T = M.T;
  ppInstrumento(PP_MEM_R.instrumento(PP_CFG.memoria, M.mundo), hz || ppMemNota(T, i), 0.13);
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
  if (M.reto) PP_RETO_COMBO.duda(M);   // en el reto, pararte corta el combo (js/modos/memoria/reto-combo.js)
  if (PP_MEM_R.tocaPista(M.aj, M.espera)) { M.brillos[M.sec[M.paso]] = 1; M.espera = 0; }
}
// tu toque: la siguiente de la melodía o se acaba
function ppMemToque(i) {
  const M = PP_MEM; if (!M || M.fase !== 'toca' || i < 0 || !M.T.mask[i]) return;
  ppLolaToque(); M.espera = 0;
  if (i !== M.sec[M.paso]) { ppMemFin(i); return; }
  ppMemLuz(i, 0.22, true, PP_CANCION_R.nota(M.cancion, M.cNota++)); M.paso++;   // lo que aciertas toca la siguiente nota de la canción del mundo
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
  if (M.reto) { setTimeout(() => { if (PP_MEM === M) PP_RETO.fin(M, rondas); }, 1300); return; }   // el reto cobra lo suyo (js/modos/memoria/reto-dia.js)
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
  const M = PP_MEM, T = M.T, g = ppGeom(T.n), MD = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js)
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
  if (M.reto) PP_RETO_COMBO.pinta(c, M);   // la chapa del combo y su barrita (js/modos/memoria/reto-combo.js)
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
// el puerto del modo Memoria (js/comun/pantallas/modos.js): su tablero y cómo va (no se gana ni se pierde: acaba), su botón de salir de la
// pausa y el ranking del reto del día (js/modos/memoria/reto-dia.js) para la ventana del ranking
PP_MODOS.apunta('memoria', {
  tablero: () => PP_MEM && PP_MEM.T,
  estado: () => ({ fin: PP_MEM.fase === 'fin' ? 'fin' : null, empezado: true }),
  salir: () => ppSalMemoria(),
  textoSalir: () => tr('Salir de Memoria'),
  rankingDelDia: dia => PP_RETO.ranking(dia),
});
hook('pp-pantalla', () => { ppMemPistaBoton(); });   // al cambiar de pantalla, la pista de Memoria sale o se esconde (js/modos/memoria/memoria-ayudas.js)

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
  const b = ppBoton(ppTextoAnuncio('VER ANUNCIO: SEGUIR', 'GRATIS: SEGUIR'), 'pp-btn2 pp-pago', () => {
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
const ppMemNivelCamino = () => ppNivelAbierto();   // donde empieza el mundo más alto abierto (tarea 809)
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
  const abiertos = PP_MEM_R.abiertos(ppMemNivelCamino(), PP_MUNDOS.map(M => M.niveles));
  if (PP_CARGA.espera(PP_CARGA.deFondos(PP_MUNDOS.filter((M, m) => abiertos[m]).map(M => M.fondo)), ppEligeMemoria)) return;   // la muestra de cada mundo abierto es su fondo; los cerrados, con candado, solo si ya está (js/comun/partida/carga-dibujos.js)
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
  t.appendChild(PP_RETO.tarjeta());   // el reto del día, arriba (js/modos/memoria/reto-dia.js, tarea 367)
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
// ni dibujo. Lo usan js/modos/memoria/reto-dia.js y js/modos/memoria/memoria.js.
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
  // acabar (o seguir) un intento con `rondas` superadas que suman `puntos` monedas (con su combo, js/modos/memoria/reto-combo-reglas.js; sin combo, 2 por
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
// Funciones puras sobre lo que se les pasa (el combo, los segundos parado, PP_CFG.reto): sin reloj, azar, SAVE ni dibujo. Lo usa js/modos/memoria/reto-dia.js.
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
// Fans of Pop · el COMBO y las FASES del reto del día en la partida (tarea 395, ADR 231; reglas en js/modos/memoria/reto-combo-reglas.js). Todo en PP_RETO_COMBO:
// · nuevo(): lo de una partida del reto (va en M.reto): el combo (x1), si ya dudaste en esta ronda y cuántas rondas se han contado.
// · duda(M): cada fotograma de tu turno (js/modos/memoria/memoria.js): si te paras más de la cuenta, el combo vuelve a x1 al momento.
// · cuenta(M, rondas): al superar una ronda, sus monedas con el combo que llevas y el combo de la siguiente; avisa al empezar una fase.
//   Cuenta cada ronda una sola vez (al fallar, js/modos/memoria/reto-dia.js vuelve a mirar la última).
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
// Fans of Pop · EL RETO DEL DÍA (tarea 367, ADR 226; reglas en js/modos/memoria/reto-dia-reglas.js, servidor en js/modos/memoria/reto-dia-servidor.js): cada día la misma
// melodía de Memoria para todos, en el mundo del día, en Normal y sin ayudas, con su ranking del día. Todo en PP_RETO:
// · tarjeta(): la tarjeta dorada de arriba de la pantalla de elegir Memoria (js/modos/memoria/memoria-elige.js): el mundo de hoy, los intentos y el botón
//   del siguiente (gratis; luego perlas o, donde hay anuncios, un anuncio). Antes de cobrar se mira otra vez que el intento siga siendo ese.
// · ronda(M): cada ronda superada guarda ya tu mejor de hoy y sus monedas, con su combo (js/modos/memoria/reto-combo.js, tarea 395; desde js/modos/memoria/memoria.js): si sales a medias o se cierra el juego, no se pierde.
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
    const b = ppBoton('', 'pp-btn pp-pago', () => ppConfirmaPerlas(perlas, ppEsc(tr('OTRO INTENTO')), paga, () => ppEligeMemoria()));   // tarea 438
    b.innerHTML = `${tr('OTRO INTENTO')} · ${ppPerlasPrecioHtml(perlas, 28)}`;
    return b;
  }
  // el botón del anuncio: se apaga al primer toque (un doble toque no abre dos) y se enciende si no se ve entero
  function botonAnuncio(d) {
    const b = ppBoton(ppTextoAnuncio('OTRO INTENTO: VER ANUNCIO', 'OTRO INTENTO: GRATIS'), 'pp-btn2 pp-pago', () => {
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

  // cada ronda superada (`rondas` hechas): tu mejor de hoy y sus monedas con el combo (js/modos/memoria/reto-combo.js), ya guardadas; M.reto lleva lo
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
// Fans of Pop · la regla de la ventana que cambia (tarea 848, ADR 422): si lo que abre ppAbre es otra ventana o la misma repintada, y qué
// toca en cada caso. Todas las ventanas usan la misma caja (#pp-tarjeta, ppAbre en js/comun/pantallas/pantallas.js) y solo cambian lo de dentro;
// un móvil dejó una vez la caja en blanco al pasar de Amigos a «¡Recogido!». Repetir la entrada obliga al navegador a pintarla entera de nuevo.
// Solo textos, sin DOM: quien la usa le pasa si ya había una ventana abierta y la firma de la vieja y de la nueva.
'use strict';
const PP_VENTANA = Object.freeze({
  // la firma de una ventana: sus clases y su título. Repintar la misma (Amigos cada 45 s, la Feria tras un anuncio, el pase tras comprar)
  // deja la misma firma; otra ventana con las mismas clases («Regalo de Lola» y «¡Toma!») la cambia por el título
  firma(clases, titulo) {
    return `${typeof clases === 'string' ? clases : ''}|${typeof titulo === 'string' ? titulo.trim() : ''}`;
  },
  // otra ventana: abierta desde cerrada o con otra firma. Empieza arriba del todo; la misma repintada se queda donde estaba
  arriba(abierta, antes, ahora) {
    return abierta !== true || antes !== ahora;
  },
  // otra ventana sobre una abierta: repite su entrada. Al abrir desde cerrada no hace falta: ya entra al aparecer
  rehace(abierta, antes, ahora) {
    return abierta === true && typeof antes === 'string' && typeof ahora === 'string' && antes !== ahora;
  },
});
if (typeof module !== 'undefined') module.exports = PP_VENTANA;

;
// Fans of Pop · PAUSA, REINICIAR NIVEL, la regla (tarea 859 del tablero, Pepins 13-12-2026): cuándo la pausa ofrece reiniciar el nivel.
// · ofrece({ d, escondido }): `d` es el nivel que se juega (PP_P.T.d) y `escondido`, si es el duelo por un compañero escondido. Se ofrece en un nivel
//   del camino (con su número global `g`), no en una práctica guiada ni en el duelo del escondido: esos se repiten desde su propia ventana.
// Dominio puro: sin reloj, azar, SAVE ni DOM. Lo conecta js/comun/pantallas/pausa-reiniciar.js.
'use strict';
const PP_PAUSA_REINICIAR_REGLA = (() => {
  const ofrece = ({ d, escondido }) => !!d && Number.isInteger(d.g) && !d.practica && !escondido;
  return Object.freeze({ ofrece });
})();
if (typeof module !== 'undefined') module.exports = PP_PAUSA_REINICIAR_REGLA;

;
// Fans of Pop · PAUSA, REINICIAR NIVEL (tarea 859 del tablero, Pepins 13-12-2026): el botón amarillo de la pausa que vuelve a empezar el nivel.
// Cuesta lo mismo que salir y volver a entrar a mano: si ya habías tocado, un corazón (ppSalirCuesta), y entrar gasta lo de siempre (ppEntra).
// · pon(col, T): añade el botón a la columna de la pausa, si el nivel T lo admite (la regla: js/comun/pantallas/pausa-reiniciar-regla.js).
// Lee de Pop: PP_P, ppBoton, ppAbre, ppQuitaPausa, ppSalirCuesta, ppSalNivel, ppEntra, ppEsDueloEscondido, tr.
'use strict';
const PP_PAUSA_REINICIAR = (() => {
  const aviso = T => ppSalirCuesta(T) ? tr('Empiezas el nivel de cero. Si reinicias ahora pierdes un corazón.') : tr('Empiezas el nivel de cero.');
  // vuelve a empezar el mismo nivel y la misma dificultad (como JUGAR OTRA VEZ de la derrota, ppOtraVez)
  function reinicia(T) {
    const d = T.d;
    ppQuitaPausa(); ppSalNivel(); PP_P.T = null;
    ppEntra(d.g, d.dif);
  }
  function pregunta(T) {
    const t = ppAbre(`<h2>${tr('¿Reiniciar el nivel?')}</h2><p class="pp-sub">${aviso(T)}</p>`);
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppQuitaPausa));
    col.appendChild(ppBoton(tr('SÍ, REINICIAR'), 'pp-btn2 pp-pago', () => reinicia(T)));
  }
  function pon(col, T) {
    if (!PP_PAUSA_REINICIAR_REGLA.ofrece({ d: T && T.d, escondido: !!T && !!ppEsDueloEscondido(T) })) return;
    col.appendChild(ppBoton(tr('REINICIAR NIVEL'), 'pp-btn2 pp-pago', () => pregunta(T)));
  }
  return Object.freeze({ pon });
})();

;
// Fans of Pop · La PORTADA AL AZAR, sus reglas (dominio; tarea 850): qué cositas flotan en la portada. Puro: el azar
// entra por parámetro y no lee SAVE, dibujos ni DOM. Lo usa PP_PORTADA_AZAR (js/comun/pantallas/portada-azar.js).
'use strict';
const PP_PORTADA_AZAR_R = (() => {
  // `n` distintas de `lista` al azar (barajado de Fisher-Yates sobre una copia)
  function saca(lista, n, azar) {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l.slice(0, n);
  }
  // `n` cositas de `todas`, primero las que ya están `cargadas` (salen al momento) y, si no llegan, de las demás (salen al llegar su dibujo)
  function cositas(todas, cargadas, n, azar) {
    const ya = new Set(cargadas), listas = todas.filter(k => ya.has(k)), faltan = todas.filter(k => !ya.has(k));
    return [...saca(listas, n, azar), ...saca(faltan, n, azar)].slice(0, n);
  }
  return Object.freeze({ saca, cositas });
})();

;
// Fans of Pop · La PORTADA AL AZAR (tarea 850; Pepins 13-12-2026: «que las cositas que flotan sean al azar siempre que abras esa pantalla y
// muchas; y el tablero pop, con skins aleatorias»): cada vez que se abre la portada salen 20 cositas sacadas al azar de todas las que ya
// pintó Yoshi para los mundos. El pop del tablero ya no va al azar (Pepins, 14-12-2026, tarea 871: es una demo del juego). Solo en pruebas; fuera, la portada de siempre. Las reglas, en portada-azar-reglas.js.
'use strict';
const PP_PORTADA_AZAR = (() => {
  const R = PP_PORTADA_AZAR_R, CUANTAS = 20;
  const activo = () => ppEsPruebas();

  // todas las cositas que flotan de todos los mundos, sin repetir (las de siempre, las de la región 1 y las de las regiones nuevas)
  function todas() {
    const fondos = PP_MUNDOS.map(M => M.fondo).filter(Boolean);
    return [...new Set([...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...fondos.flatMap(f => PP_YOSHI.flotasDe(f))])];
  }

  let cositas = null;
  // al abrir la portada: otras cositas. No se piden aquí: ya las baja la segunda tanda de la carga (js/comun/partida/carga-dibujos.js), y
  // primero salen las que ya llegaron
  function abre(azar = Math.random) {
    if (!activo()) { cositas = null; return; }
    const lista = todas();
    cositas = R.cositas(lista, lista.filter(k => PP_IMG[k]), CUANTAS, azar);
  }
  // lo que flota en la portada ({ lista, n }) o null (lo de siempre del fondo del Jardín)
  const flota = () => (activo() && cositas ? { lista: cositas, n: CUANTAS } : null);
  return Object.freeze({ CUANTAS, todas, abre, flota });
})();

;
// Fans of Pop · QUÉ DICE LA VENTANA DEL JEFE ganado (tarea 902, tras el avance por dificultad de la tarea 809, ADR 402). Solo la cuenta, sin texto ni DOM:
// quien la pinta (ppVentanaMundoAbre, js/comun/pantallas/pantallas.js) pone la frase de cada caso con tr().
// · aviso(abre, mundo, total): 'abre' si este jefe abre un mundo (`abre`, de ppAvanceGana), 'espera' si no abre nada porque el siguiente ya
//   estaba abierto (lo abrió otra dificultad) y 'ultimo' en el último mundo del juego. `m`: el mundo al que lleva ¡VAMOS! (null: al camino).
'use strict';
const PP_MUNDO_ABRE_R = Object.freeze({
  aviso(abre, mundo, total) {
    if (Number.isInteger(abre)) return Object.freeze({ k: 'abre', m: abre });
    if (mundo + 1 >= total) return Object.freeze({ k: 'ultimo', m: null });
    return Object.freeze({ k: 'espera', m: mundo + 1 });
  },
});

;
// Fans of Pop · PANTALLAS: qué se ve ahora (portada, camino o nivel), las ventanas en HTML (amigo rescatado, nivel superado,
// descanso, sin corazones, final, cómo se juega) y el TUTORIAL DE LOLA: su bocadillo abajo, que explica los primeros niveles
// paso a paso (Daniel, 30-10-2026: «no tengo ni idea de jugar»). El lienzo pinta detrás; todo esto va en la capa #pp-ui.
'use strict';
const PP_PANT = { actual: 'titulo', pausa: false };
const $pp = s => document.querySelector(s);
// repinta lo que depende del dinero y de las ayudas (la barra de ayudas, el lateral del camino y la portada), tras un cambio que no pasa por una partida
function ppRefrescaTodo() { ppBarraAyudas(); ppPintaLateral(); if (PP_PANT.actual === 'titulo') ppIrA('titulo'); }
function ppIrA(p) {
  const antes = PP_PANT.actual;
  fire('pp-ir-a', p);   // antes de cambiar: un modo abierto se cierra si te vas a otra pantalla (la raid, js/modos/raid/adaptadores/puerto.js)
  PP_PANT.actual = p; PP_PANT.pausa = false;   // cambiar de pantalla acaba con la pausa (reporte 28: si no, el nivel se quedaba congelado)
  if (p !== 'sala' && p !== 'duelo') ppCortCancela();   // salir del nivel durante la cortinilla de un jefe la apaga
  if (p === 'titulo') ppMusica('menu'); else ppMusicaRuta();
  $pp('#pp-titulo').hidden = p !== 'titulo';
  if (p !== 'sala' && p !== 'duelo' && p !== 'memoria') ppLolaCierra();
  if (p !== 'duelo' && p !== 'sala') $pp('#pp-listo').hidden = true;
  if (p !== 'mapa') $pp('#pp-presenta').hidden = true;   // la presentación de un mundo es solo del camino (js/comun/mundos/mundo-presenta-juego.js)
  $pp('#pp-pausa').hidden = p === 'titulo' || p === 'mapa' || p === 'raid';   // en el camino sobra: abajo ya están INICIO y TIENDA (tarea #272)
  $pp('#pp-pausa').classList.toggle('pp-pausa-baja', ppBarraPausaBaja(p));   // en un nivel, bajo la barra (tarea #373, js/comun/pantallas/barra-recursos.js)
  ppBarraAyudas(); fire('pp-pantalla', p); ppPintaLateral(); ppPintaCamino();   // la barra de ayudas en los niveles (y los botones de cada modo, como la pista de Memoria); en el camino, los botones de los lados y la barra de abajo (js/comun/camino/camino-barra.js)
  if (p === 'mapa') { PP_FICHA.alCamino(); setTimeout(ppAlLlegarAlCamino, 400); }   // el camino vuelve a tu nivel (js/comun/mundos/ficha-nivel.js, tarea 447); luego, regalo diario, pack de bienvenida…
  if (p !== 'titulo') PP_POPS_JUEGO.presta(null);   // fuera de la portada, suena el pop puesto
  if (p === 'titulo') {
    if (antes !== 'titulo' || !PP_PORTADA_AZAR.flota()) PP_PORTADA_AZAR.abre();   // otras cositas cada vez que se abre (tarea 850)
    const hay = ppHayCamino();
    // el lema va bajo el logo (js/comun/dibujo/pintar.js); la cajita solo dice por dónde vas, si ya has jugado (tarea 689)
    const rec = $pp('#pp-record');
    rec.textContent = hay ? tr('Vas por el nivel {n}', { n: ppNivelPortada() }) : SAVE.estrellas ? tr('Récord: {n} estrellas', { n: SAVE.estrellas }) : '';
    rec.hidden = !rec.textContent;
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
// abre una ventana en la caja de siempre (#pp-tarjeta). Tarea 848 (ADR 422): si es otra ventana (PP_VENTANA, js/comun/pantallas/ventana-regla.js),
// empieza arriba del todo y, si sustituye a una abierta, repite su entrada para que el móvil la pinte entera. Repintar la misma ventana no
// la mueve ni la hace botar. Se mira al acabar quien la abre (queueMicrotask, antes de pintar): su título y sus clases se ponen después de ppAbre.
function ppAbre(html, ancha = false) {
  const m = $pp('#pp-modal'), t = $pp('#pp-tarjeta'), abierta = !m.hidden, antes = ppVentanaFirma(t);
  t.className = 'pp-tarjeta' + (ancha ? ' pp-ancha' : ''); t.innerHTML = html; m.hidden = false;
  queueMicrotask(() => {
    const ahora = ppVentanaFirma(t);
    if (PP_VENTANA.arriba(abierta, antes, ahora)) t.scrollTop = 0;
    if (PP_VENTANA.rehace(abierta, antes, ahora)) ppVentanaEntra(t);
  });
  return t;
}
// cómo se reconoce una ventana: sus clases y su título (el del texto o el de la franja de arriba, ppBotonVolver)
function ppVentanaFirma(t) { const h = t.querySelector(':scope > .pp-cab h2, :scope > h2'); return PP_VENTANA.firma(t.className, h ? h.textContent : ''); }
// la entrada de la ventana otra vez: se quita la animación, se mide (el navegador lo apunta) y se devuelve la de su CSS
function ppVentanaEntra(t) { t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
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
  for (let k = 0; k < total; k++) h += `<span class="pp-est${k < n ? ' pp-on' : ''}" style="animation-delay:${0.15 + k * 0.18}s">${PP_IMG['i-estrella'] ? `<img src="${ppDibujoRuta('i-estrella')}" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>` : ''}</span>`;
  return h + '</div>';
}
// un icono de Yoshi en HTML (moneda, cofre…); si aún no está, una bolita de color
function ppIcono(k, px, col = '#ffd64a') {
  return PP_IMG[k] ? `<img class="pp-ico" data-i="${k}" src="${ppDibujoRuta(k)}" alt="" style="width:${px}px;height:${px}px${PP_LISO ? ';image-rendering:auto' : ''}">`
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
  t.appendChild(ppBoton(tr('¡SIGUIENTE!'), 'pp-btn', PP_P.T.d.evento ? ppEventoSiguiente : ppPrimerosSiguiente));   // #140; un nivel del Mundo de Nieve sigue por su camino (js/comun/evento/evento-entrega.js)
}
// sin toques: se ha perdido un corazón (partida.js) y se repite el nivel o se vuelve al camino
function ppVentanaSinToques() {
  const t = ppAbreDerrota(PP_INFINITAS.frase());   // ¡Casi! y cuánto faltaba (js/comun/victoria/pantalla-victoria.js); con infinitos, «no pierdes ninguno» (js/comun/mundos/infinitas.js, tarea 410)
  PP_CONSEJO_VISTA.pon(t);   // Lola aconseja el compañero que mejor va con ese nivel (js/comun/coleccion/consejo-lola.js, tarea 547)
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
}
// el avance por dificultad (tarea 809): el jefe que abre un mundo nuevo (`abre`, de ppAvanceGana) lo anuncia en cualquier dificultad; ¡VAMOS! lleva a él
// `abre` null: no abre nada; si el siguiente ya estaba abierto (lo abrió otra dificultad), «ya te esperaba» y ¡VAMOS! lleva a él (tarea 902);
// en el último mundo, «Pronto llegan más». Qué caso es lo dice PP_MUNDO_ABRE_R (js/comun/pantallas/mundo-abre-regla.js)
function ppVentanaMundoAbre(abre, dif) {
  const a = PP_MUNDO_ABRE_R.aviso(abre, PP_P.T.d.mundo, PP_MUNDOS.length), dice = a.m === null ? {} : { n: a.m + 1, nombre: tr(PP_MUNDOS[a.m].nombre) };
  const txt = a.k === 'abre' ? tr('Se abre el mundo {n}: {nombre}.', dice) : a.k === 'espera' ? tr('El mundo {n}, {nombre}, ya te esperaba.', dice) : tr('¡Pronto llegan más mundos!');
  const t = ppAbreVictoria(`<p class="pp-sub">${txt}</p>${ppHistoriaFinal(dif)}`, false, tr('¡Mundo superado!'), { vuelta: () => ppVentanaMundoAbre(abre, dif) });
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { if (a.m !== null) ppMapaVer(a.m, 0); ppAlCamino(); }));
}
// sin corazones: el reloj del siguiente, o llenarlos con monedas o perlas, o un anuncio (js/comun/tienda/tienda.js)
// `vuelta`: adónde se va al llenarlos o al salir (el camino; en el duelo por un compañero escondido, su ventana de reintentar)
function ppVentanaSinCorazones(vuelta = null) {
  const sal = () => { clearInterval(tic); (vuelta || ppAlCamino)(); };
  const t = ppAbre(`<h2>${tr('¡Uy! Sin corazones')}</h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div><p class="pp-sub" id="pp-reloj"></p><p class="pp-sub">${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 26)}</p>`);
  ppTutorial('sinCorazones');
  const reloj = () => { const el = $pp('#pp-reloj'); if (!el) { clearInterval(tic); return; }
    el.textContent = ppHayCorazon() ? tr('¡Ya puedes jugar!') : tr('El siguiente corazón llega en {t}', { t: ppReloj(ppFaltaVida()) }); };
  const tic = setInterval(reloj, 1000); reloj();
  // tarea #246 y 368: el rosa de monedas, el anuncio, el dorado de perlas y lo demás plegado en «Más opciones»
  const mas = ppPlegado(tr('Más opciones'));
  ppBotonesSinCorazones(t, () => { play('ppPremio'); sal(); }, () => { clearInterval(tic); ppVentanaSinCorazones(vuelta); });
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
    <p class="pp-sub">${tr('Fallar cuesta un corazón; vuelve uno cada 30 minutos. Gana al jefe y se abre el difícil.')}</p>${fire('pp-como-se-juega')}`, true);   // lo que añade cada modo (la raid, si ya la tienes)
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
  const companero = ppEsDueloEscondido(T);
  if (ppInfinitas()) return companero ? tr('Tienes corazones infinitos: si sales, solo pierdes al compañero.') : tr('Tienes corazones infinitos: si sales, no pierdes ninguno.');
  return companero ? tr('Si sales, pierdes un corazón y al compañero.') : tr('Si sales ahora pierdes un corazón.');
}
// ¿salir del nivel T cuesta algo? Ya has tocado (SAVE.dentro: los niveles gratis no lo marcan) y pierdes un corazón o al compañero
const ppSalirCuesta = T => !!T && !!SAVE.dentro && (!ppInfinitas() || !!ppEsDueloEscondido(T));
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
  PP_PANT.pausa = true; fire('pp-pausa');   // lo que corre encima del nivel se corta (la entrada de un místico, js/comun/misticos/misticos-escena.js)
  const t = ppAbre(`<h2>${tr('Pausa')}</h2>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('SEGUIR'), 'pp-btn', ppQuitaPausa));
  const modo = PP_PANT.actual;   // Memoria y el duelo dan su botón de salir (js/comun/pantallas/modos.js)
  if (PP_MODOS.tiene(modo, 'salir')) col.appendChild(ppBoton(PP_MODOS.pide(modo, 'textoSalir'), 'pp-btn2 pp-volver', () => { ppQuitaPausa(); PP_MODOS.pide(modo, 'salir'); }));
  if (!enNivel) col.appendChild(ppBoton(tr('Tienda'), 'pp-btn2 pp-pago', () => { PP_PANT.pausa = false; ppTienda(null, 'ofertas'); }));
  const T = enNivel && PP_P ? PP_P.T : null;   // los dos botones de salir piden confirmación si cuesta (ppConfirmaSalir)
  if (enNivel) PP_PAUSA_REINICIAR.pon(col, T);   // REINICIAR NIVEL, entre SEGUIR y salir (tarea 859)
  // salir a medias, si ya has tocado, cuesta un corazón (como en Candy Crush): se avisa en el texto
  if (enNivel && SAVE.dentro) col.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppPausaAviso(PP_P.T)}</p>`);
  if (enNivel) col.appendChild(ppBoton(tr('Salir del nivel'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); ppSalNivel(); PP_P.T = null; ppAlCamino(); })));
  col.appendChild(ppBoton(tr('Menú principal'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); if (PP_P && PP_P.T) ppSalNivel(); ppGuardaCamino(); PP_P = null; ppIrA('titulo'); })));
  col.appendChild(ppFilasSonido());
}
function ppQuitaPausa() { ppCierra(); }   // cerrar la ventana ya acaba con la pausa (ppCierra)
/* ---------- el tutorial de Lola: en js/comun/pantallas/lola.js ---------- */

;
// Fans of Pop · OPCIONES POR BLOQUES (tarea 430, boceto B de Pepins; «codigo» = CÓDIGO REGALO, tarea 118): qué bloques lleva la ventana de Opciones, con qué filas y en qué orden.
// Solo datos y reglas, sin DOM ni SAVE: la ventana la pinta js/comun/pantallas/opciones-pantalla.js. «empezar» (EMPEZAR DE NUEVO) solo sale con un camino
// empezado, como en la columna de siempre; un bloque que se queda sin filas no sale.
'use strict';
const PP_OPC_BLOQUES = (() => {
  const BLOQUES = Object.freeze([
    { titulo: 'SONIDO', filas: ['sonido', 'vibracion'] },
    { titulo: 'JUEGO', filas: ['idioma', 'ahorro', 'inclinar', 'consejos'] },
    { titulo: 'CUENTA', filas: ['cuenta', 'codigo'] },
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
// las páginas legales y los créditos; en la app, y solo donde la ley lo pide (Europa), también ANUNCIOS para cambiar la respuesta al mensaje de
// consentimiento de Google (ANUNCIOS.privacidadRequerida de core, ADR 409). Se añade cuando Google responde, sin hacer esperar a la ventana.
function ppOpcLegal() {
  const fila = ppOpcBotones(ppOpcBoton(tr('PRIVACIDAD'), () => ppOpcWeb('privacidad')), ppOpcBoton(tr('CONDICIONES'), () => ppOpcWeb('condiciones')), ppOpcBoton(tr('CRÉDITOS'), ppOpcCreditos));
  if (typeof ANUNCIOS !== 'undefined') ANUNCIOS.privacidadRequerida().then(si => { if (si) fila.append(ppOpcBoton(tr('ANUNCIOS'), () => ANUNCIOS.abrePrivacidad())); });
  return fila;
}
const PP_OPC_FILAS = {
  sonido: () => ppBarrasSonido(),
  vibracion: () => OPCIONES.interruptor(tr('Vibración'), tr('El móvil tiembla un poco al hacer pop.'), () => !SAVE.sinVibrar, v => { SAVE.sinVibrar = !v; ppGuarda(); }),
  idioma: () => OPCIONES.idioma(),
  ahorro: () => AHORRO.fila(),
  inclinar: () => (typeof INCLINACION !== 'undefined' ? INCLINACION.fila() : null),   // las cositas del fondo como en agua (tarea 655)
  consejos: () => OPCIONES.interruptor(tr('Consejos de Lola'), tr('Lola te explica lo nuevo cuando sale.'), () => !SAVE.sinConsejos, v => { SAVE.sinConsejos = !v; ppGuarda(); }),
  cuenta: ppOpcCuenta,
  codigo: () => ppOpcBotones(ppOpcBoton(tr('CÓDIGO REGALO'), ppCodigoAbre)),   // la ventana de js/comun/tienda/codigos-pantalla.js (tarea 118)
  ayuda: () => ppOpcBotones(ppOpcComoSeJuega(), ppOpcBoton(tr('NOVEDADES'), ppOpcNovedades)),
  legal: ppOpcLegal,
  empezar: () => ppOpcBotones(ppOpcBoton(tr('EMPEZAR DE NUEVO'), ppConfirmaDeNuevo, 'pp-op-azul')),
};
// la agenda de Lola (tarea 588, Pepins 05-12-2026) ocupa el sitio de «Cómo se juega» y al cerrarla se vuelve aquí
const ppOpcComoSeJuega = () => ppOpcBoton(tr('AGENDA DE LOLA'), () => PP_AGENDA_VISTA.abre(null, ppOpciones));
function ppOpciones() {
  const t = ppAbre(`<h2>${tr('Opciones')}</h2>`);
  const caja = document.createElement('div'); caja.className = 'pp-op'; t.appendChild(caja);
  for (const b of PP_OPC_BLOQUES.bloques({ caminoEmpezado: ppHayCamino() })) {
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
  // las listas con desplazamiento propio dentro de una ventana (las de overflow auto de css/pop.css, tienda.css, pase.css, duelo.css, perfil.css, amigos.css y memoria.css)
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
// Fans of Pop · qué clases de estilo lleva la pantalla según lo que hay en ella (tarea 693, ADR 355). Los estilos preguntaban con
// :has() («la ventana que lleva dentro la victoria», «la pantalla con una ventana abierta»), y un navegador anterior a Chrome 105
// tira esas reglas enteras: la victoria salía sin su fondo y Lola tapaba los botones. Ahora la pregunta la contesta el código y el
// estilo solo mira una clase. Aquí van las cuentas, sin DOM; quien mira la pantalla y pone las clases: js/comun/pantallas/clases-pantalla.js.
'use strict';
const PP_CLASES_PANTALLA = {
  // lo que lleva dentro la ventana (#pp-modal) → las clases que se le ponen a ella. pp-m-barra: enseña la barra de monedas de arriba
  DENTRO: {
    'pp-gana': ['pp-m-gana', 'pp-m-barra'],
    'pp-pase-ventana': ['pp-m-barra'],
    'pp-rg-toma': ['pp-m-barra'],
    'pp-tienda': ['pp-m-tienda'],
    'pp-agenda': ['pp-m-agenda'],
    'pp-mem-pantalla': ['pp-m-memoria'],
  },
  VENTANA: ['pp-m-gana', 'pp-m-barra', 'pp-m-tienda', 'pp-m-agenda', 'pp-m-memoria'],
  // las de la pantalla entera (#pp-ui): hay una ventana abierta, está el cartel de «¡Toques extra!», Lola tapa todo hasta ¡VALE!
  UI: ['pp-con-ventana', 'pp-con-fiesta', 'pp-lola-tapa'],
  BARRA_LLENA: 6,     // botones a la vista con los que la barra de abajo encoge letras y dibujos
  AYUDAS_MUCHAS: 4,   // botones de ayuda con los que la barra de ayudas se aprieta (Pesadilla: hasta 5)
  // marcas: las claves de DENTRO que hay ahora dentro de la ventana
  ventana(marcas) {
    return this.VENTANA.filter(c => marcas.some(m => (this.DENTRO[m] || []).includes(c)));
  },
  // foto: { ventana, fiesta, lolaTapa }, cada uno verdadero o falso
  ui(foto) {
    const si = { 'pp-con-ventana': foto.ventana, 'pp-con-fiesta': foto.fiesta, 'pp-lola-tapa': foto.lolaTapa };
    return this.UI.filter(c => !!si[c]);
  },
  barraLlena(visibles) { return visibles >= this.BARRA_LLENA; },
  ayudasMuchas(botones) { return botones >= this.AYUDAS_MUCHAS; },
  // de las clases `propias`, cuáles hay que poner y cuáles quitar para pasar de `tiene` a `debe` (las demás clases no se tocan)
  cambios(propias, tiene, debe) {
    return {
      pon: propias.filter(c => debe.includes(c) && !tiene.includes(c)),
      quita: propias.filter(c => !debe.includes(c) && tiene.includes(c)),
    };
  },
};

;
// Fans of Pop · pone en la pantalla las clases de estilo que dicen qué hay en ella (tarea 693, ADR 355): ventana abierta, qué
// ventana es, Lola tapando, barra de abajo con seis botones y barra de ayudas con cuatro o más. Mira la pantalla cada vez que
// cambia (como el aviso de «hay más abajo», js/comun/pantallas/hay-mas.js) y antes de que se pinte, así que ninguna pantalla tiene
// que acordarse de avisar. Qué clase toca en cada caso: PP_CLASES_PANTALLA (js/comun/pantallas/clases-pantalla-regla.js).
// Los estilos que las usan: css/victoria.css, victoria-panel.css, lola.css, pop.css, tienda.css, duelo.css, agenda.css, memoria.css, amigos.css, ayudas.css y companeros.css.
'use strict';
const PP_CLASES_PANTALLA_VISTA = {
  // deja en `el`, de las clases `propias`, justo las de `debe`; si ya está bien no escribe nada (escribir despertaría otra vez al vigilante)
  deja(el, propias, debe) {
    const c = PP_CLASES_PANTALLA.cambios(propias, Array.from(el.classList), debe);
    if (c.pon.length) el.classList.add(...c.pon);
    if (c.quita.length) el.classList.remove(...c.quita);
  },
  mira() {
    const R = PP_CLASES_PANTALLA, ui = document.querySelector('#pp-ui'), m = document.querySelector('#pp-modal');
    if (!ui || !m) return;
    this.deja(m, R.VENTANA, R.ventana(Object.keys(R.DENTRO).filter(k => m.querySelector('.' + k))));
    this.deja(ui, R.UI, R.ui({
      ventana: !m.hidden,
      fiesta: !!ui.querySelector('.pp-fiesta-toques'),
      lolaTapa: !!ui.querySelector('#pp-lola.pp-bloquea:not([hidden])'),
    }));
    for (const b of ui.querySelectorAll('.pp-barra')) {
      const visibles = Array.from(b.children).filter(h => !h.hidden).length;
      this.deja(b, ['pp-barra-llena'], R.barraLlena(visibles) ? ['pp-barra-llena'] : []);
    }
    const a = ui.querySelector('#pp-ayudas');
    if (a) this.deja(a, ['pp-ayudas-muchas'], R.ayudasMuchas(a.children.length) ? ['pp-ayudas-muchas'] : []);
  },
  empieza() {
    const ui = document.querySelector('#pp-ui');
    if (!ui) return;
    // lo que entra y sale, lo que se esconde (hidden) y las clases; el aviso llega antes de pintar, con todos los cambios juntos
    new MutationObserver(() => this.mira()).observe(ui, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    this.mira();
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => PP_CLASES_PANTALLA_VISTA.empieza());
else PP_CLASES_PANTALLA_VISTA.empieza();

;
// Fans of Pop · LA BARRA DE LA PORTADA (tarea #143, ADR 176; Pepins, 20-11-2026: «barra abajo con iconos»): cada botón de la barra
// lleva su dibujo (el que pintó Yoshi o, si no carga, uno hecho con código, contorno grueso, sin emojis) y su nombre debajo. Los botones siguen siendo los de index.html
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
// los dibujos pintados por Yoshi (tarea #357, Pepins 25-11-2026): img-liso/bi-<clave>.png
// la tienda no: Pepins prefiere el estuche de perlas de siempre a la bolsa de Yoshi (reporte 57, tarea 632, 05-12-2026)
const PP_BARRA_PINTADOS = Object.freeze(['amigos', 'companeros', 'duelo', 'inicio', 'opciones', 'perfil']);
// el dibujo de código de un botón (el de siempre, y el respaldo del pintado): SVG o, la tienda, la imagen de perlas
function ppBarraRespaldo(clave) {
  if (clave === 'torre') return `<img class="pp-barra-ico" src="${ppDibujoRuta('to-torre')}" alt="" style="image-rendering:auto">`;   // la Torre del CEO de Yoshi (tarea 619)
  if (clave === 'tienda') return `<img class="pp-barra-ico" src="${ppDibujoRuta('i-perlas')}" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>`;
  return `<svg class="pp-barra-ico" viewBox="0 0 48 48" aria-hidden="true">${PP_BARRA_ICONOS[clave] || ''}</svg>`;
}
// el dibujo de un botón: el pintado (marcado con data-respaldo para volver al de código si no carga)
function ppBarraIcono(clave) {
  if (!PP_BARRA_PINTADOS.includes(clave)) return ppBarraRespaldo(clave);
  return `<img class="pp-barra-ico" src="${ppDibujoRuta('bi-' + clave)}" alt="" data-respaldo="${clave}" style="image-rendering:auto">`;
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
//   también los de Yoshi): INICIO (azul, a la portada), EQUIPO (turquesa, solo con el flag
//   de compañeros), TORRE (naranja, la Torre del CEO; tarea 619) y TIENDA (dorada). La barra de corazones y monedas del lienzo va justo encima (ppPintaMapa).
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
  ppBarraBoton('#pp-camino-torre', 'torre', tr('TORRE')).onclick = () => { play('select'); ppHistoriaTorre(); };   // la Torre del CEO, un piso por región (js/comun/mundos/historia-juego.js; Pepins, 09-12-2026, opción A)
  ppBarraBoton('#pp-camino-tienda', 'tienda', tr('TIENDA')).onclick = () => { play('select'); ppTienda(null, 'ofertas'); };
  const eq = ppBarraBoton('#pp-camino-equipo', 'companeros', tr('EQUIPO'));
  eq.hidden = false;
  eq.onclick = () => ppVentanaCompaneros('equipo');
  ppPrimerosLado(eq, 'equipo');   // en una partida nueva, con candado hasta su nivel
}
function ppPintaCamino() { PP_CAMINO_VISTO = ''; ppPintaCaminoAyudas(); ppPintaCaminoBarra(); }

;
// Fans of Pop · LOS TEXTOS DE LA TORRE DEL CEO: un piso por región (tareas 514 y 619). En cada uno, lo que cuenta Lola al abrir cada mundo
// de la región y el final al vencer a su último jefe. Región 1 (Dulce Hogar): guion aprobado por Pepins el 02-12-2026. Región 2 (Valle
// Arcoíris) y la entrada de la Torre Interdimensional: aprobadas el 09-12-2026. Región 3 (Mundo Píxel): guion aprobado tal cual el 08-12-2026. Solo datos: qué toca y cuándo, en
// js/comun/mundos/historia.js.
// El inglés de cada frase está en idioma/en-historia.js (se busca por la frase en español, como todo el juego).
'use strict';
const PP_HISTORIA_TEXTOS = Object.freeze({
  // lo que cuenta Lola arriba de los pisos: la Torre es interdimensional (ideas 1 y 2 de Pepins, 09-12-2026)
  entrada: "El CEO metió todos los mundos bonitos en una fotocopiadora cuántica para venderlos como DLC. La máquina explotó y rajó el espacio. Ahora cada piso es una puerta a un mundo copiado, y en cada uno manda un CEO distinto. Vamos a cerrar las grietas, piso a piso.",
  regiones: Object.freeze([
  Object.freeze({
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
    final: "El CEO se queda sin diapositivas. Los amigos vuelven a casa y yo recupero mi silla, aunque ya no la quiero. Dicen que la Torre sigue subiendo, más allá del Valle Arcoíris. ¿Vienes?",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Subimos un piso y, ¡zas!, otro mundo. Este Valle es una copia: las mariposas parpadean como un vídeo con mala conexión.",
      "Los molinos de la copia giran al revés. Dicen que así hay más \"engagement\".",
      "En el lago de verdad las ranas cantaban. Aquí solo dicen \"descargando\".",
      "Las fresas de la copia vienen en cajas sorpresa. Nunca sabes si te toca fresa o factura.",
      "Estos girasoles miran a la pantalla, no al sol. El CEO dice que es más rentable.",
      "Las abejas trabajan sin vacaciones. Me recuerdan a mi antiguo equipo.",
      "La grieta está justo debajo de este puente. No mires abajo: hay un mundo cargando.",
      "Desde aquí se ven otras copias del Valle, flotando como pestañas abiertas.",
      "Huele tan bien que Microblizz quiso cobrar por respirar. Casi lo consigue.",
      "Aquí espera el CEO arcoíris, otra copia del jefe. Dice que hasta el arcoíris es suyo. Vamos a devolvérselo al cielo."]),
    final: "La grieta del Valle se cierra con un clic. El CEO arcoíris se borra como un píxel suelto. Pero la Torre sigue subiendo... y huele a 8 bits.",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Microblizz ha comprado el Mundo Píxel. Quiere \"remasterizarlo\": más brillos, más anuncios y menos alma. Vamos a salvarlo cuadradito a cuadradito.",
      "Los tucanes no quieren gráficos nuevos. Dicen que con ocho colores se vive muy bien.",
      "El CEO quiere poner aquí un oasis de pago. De momento, el agua sigue siendo gratis.",
      "Este volcán echa gominolas, no lava. Microblizz quiere venderlas en sobres sorpresa.",
      "Estas luces del cielo van a 8 bits y son preciosas. No necesitan un parche de 40 gigas.",
      "En este mapa no hay cofres de botín: hay monedas de verdad. Rarísimo, viniendo de esta empresa.",
      "Aquí se hacían juguetes que duraban años. Microblizz los quiere con una pila que no se puede cambiar.",
      "Estos libros mágicos se leen sin suscripción. Por eso Microblizz los quiere \"digitalizar\".",
      "Una moneda, una partida. Sin pases de temporada. Así eran las cosas antes.",
      "El CEO se ha coronado rey del Mundo Píxel. Este castillo es su remaster. Vamos a devolverle los píxeles a todo el mundo."]),
    final: "El rey se queda sin corona y sin remaster. El Mundo Píxel sigue igual de cuadrado y de bonito. ¿Quedan más pisos? Yo diría que sí.",
  }),
]) });

;
// Fans of Pop · LA HISTORIA DE LA TORRE DEL CEO (dominio puro; tareas 514 y 619): la Torre tiene UN PISO POR REGIÓN (Pepins, 09-12-2026).
// Aquí: qué capítulo de Lola toca en cada mundo, qué pisos se ven y qué final sale al acabar una región. Sin DOM, sin SAVE y sin reloj:
// lo enseña js/comun/mundos/historia-juego.js. Los textos, en js/comun/mundos/historia-datos.js.
'use strict';
const PP_HISTORIA = Object.freeze((() => {
  const POR = 10;   // mundos por región: el mismo PP_MUNDOS_POR_REGION de js/comun/mundos/regiones/regiones.js (lo fija su test)
  const entero = n => Number.isInteger(n) && n >= 0;
  const region = (r, textos) => (entero(r) && textos && textos.regiones[r]) || null;   // r: 0 = la primera región
  // el capítulo del mundo m (0 = el primero) o '' si ese mundo aún no tiene historia
  const capitulo = (m, textos) => { const t = entero(m) ? region(Math.floor(m / POR), textos) : null; return (t && t.capitulos[m % POR]) || ''; };
  // el final de la región r o '' si no tiene
  const final = (r, textos) => { const t = region(r, textos); return (t && t.final) || ''; };
  // los finales ya contados (números de región, 1 = la primera). `fin` es lo que se guardaba antes (solo la región 1) y `fines` lo de ahora
  const vistos = (fin, fines) => { const v = Array.isArray(fines) ? fines.filter(entero) : []; return fin && !v.includes(1) ? [1, ...v] : v; };
  // al vencer por primera vez al jefe del mundo m en el camino normal (no en difícil ni pesadilla): el final pendiente de la región más baja ya
  // acabada que lo tenga. Así quien ya había pasado el mundo 10 sin verlo lo ve al superar su siguiente mundo. -1 si no toca ninguno.
  const finalToca = (m, dif, visto, textos) => {
    if (!entero(m) || dif) return -1;
    for (let r = 0; r < Math.floor((m + 1) / POR); r++) if (final(r, textos) && !visto.includes(r + 1)) return r;
    return -1;
  };
  // los pisos de la Torre, uno por región, de arriba abajo, con su estado según el mundo en el que estás (`actual`) y sus mundos
  const pisos = (regiones, actual) => {
    const a = entero(actual) ? actual : 0, aqui = Math.floor(a / POR);
    return Object.freeze(Array.from({ length: regiones }, (_, k) => regiones - 1 - k).map(r => Object.freeze({
      r, n: r + 1, estado: r < aqui ? 'hecho' : r === aqui ? 'aqui' : 'cerrado',
      desde: r * POR, hasta: r < aqui ? r * POR + POR - 1 : r === aqui ? a : -1 })));   // los mundos con capítulo ya abierto (hasta -1: ninguno)
  };
  return { POR, capitulo, final, vistos, finalToca, pisos };
})());
if (typeof module !== 'undefined') module.exports = PP_HISTORIA;

;
// Fans of Pop · LA TORRE DEL CEO en pantalla (tarea 514; Pepins, 02-12-2026; un piso por región desde la tarea 619, 09-12-2026). Va así:
// · la viñeta de Lola con el capítulo del mundo, dentro de la presentación del mundo (js/comun/mundos/mundo-presenta-juego.js);
// · la ventana «La Torre» con un piso por región, dónde estás y los capítulos ya abiertos (se abre desde esa presentación);
// · el final de cada región, una sola vez, al vencer a su último jefe (js/comun/pantallas/pantallas.js, ppVentanaMundoAbre).
// Lo guardado: SAVE.historiaFines (los finales ya contados, por número de región; SAVE.historiaFin es el de antes, solo la región 1).
// Qué toca: js/comun/mundos/historia.js; los textos: js/comun/mundos/historia-datos.js.
'use strict';
// el capítulo del mundo y, si su piso tiene guardián disfrazado con frase (js/comun/mundos/regiones/r01-jefes.js), Lola lo presenta detrás
const ppHistoriaGuardian = m => { const j = typeof PP_JEFES !== 'undefined' && PP_MUNDOS[m] ? PP_JEFES.delFondo(PP_MUNDOS[m].fondo) : null; return j && j.lola ? ' ' + tr(j.lola) : ''; };
const ppHistoriaCapitulo = m => { const c = PP_HISTORIA.capitulo(m, PP_HISTORIA_TEXTOS); return c ? tr(c) + ppHistoriaGuardian(m) : ''; };
// la viñeta de Lola al lado de su dibujo (vacía si no hay capítulo)
function ppHistoriaVineta(m) {
  const c = ppHistoriaCapitulo(m);
  if (!c) return '';
  return `<div class="pp-his-vineta"><b>${tr('LOLA CUENTA')}</b><p>${c}</p><button type="button" class="pp-his-torre">${tr('LA TORRE')}</button></div>`;
}
// los finales ya contados (con el de antes, que solo era de la región 1)
const ppHistoriaVistos = () => PP_HISTORIA.vistos(SAVE.historiaFin, SAVE.historiaFines);
// un piso: el nombre de su región y, si ya has llegado, los capítulos abiertos con el nombre de su mundo y el final si ya salió
function ppHistoriaPiso(p, arriba, vistos) {
  const caps = [];
  for (let m = p.desde; m <= p.hasta && m < PP_MUNDOS.length; m++) { const c = ppHistoriaCapitulo(m); if (c) caps.push(`<span><u>${tr(PP_MUNDOS[m].nombre)}</u> ${c}</span>`); }
  const fin = vistos.includes(p.n) ? PP_HISTORIA.final(p.r, PP_HISTORIA_TEXTOS) : '';
  if (fin) caps.push(`<span class="pp-his-fin">${tr(fin)}</span>`);
  const marca = p.estado === 'aqui' ? tr('Aquí estás') : p.estado === 'cerrado' ? tr('Todavía cerrado') : '';
  const jefe = arriba ? ppIcono('sl-ceo', 44, '#8a8aa8') : '';   // arriba del todo espera el CEO
  return `<li class="pp-his-piso pp-his-${p.estado}"><i>${p.n}</i>${jefe}<div><b>${tr(PP_REGIONES[p.r].nombre)}</b>${marca ? `<em>${marca}</em>` : ''}${caps.join('')}</div></li>`;
}
// la ventana con los pisos, uno por región abierta: arriba el último
function ppHistoriaTorre(alCerrar = () => {}) {
  const regiones = Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR), vistos = ppHistoriaVistos();
  const filas = PP_HISTORIA.pisos(regiones, ppMundoActual()).map(p => ppHistoriaPiso(p, p.r === regiones - 1, vistos)).join('');
  const dibujo = ppTieneImg('to-torre') ? `<img class="pp-his-dibujo" src="${PP_IMG['to-torre'].src}" alt="">` : '';   // el de Yoshi (preparar_liso.py)
  const t = ppAbre(`<div class="pp-his-cab">${dibujo}<h2>${tr('La Torre Interdimensional')}</h2></div><p class="pp-his-entrada">${tr(PP_HISTORIA_TEXTOS.entrada)}</p><ul class="pp-his-lista">${filas}</ul>`, true);
  t.appendChild(ppBoton(tr('Seguir'), 'pp-btn', () => { ppCierra(); alCerrar(); }));
  const aqui = t.querySelector('.pp-his-aqui'); if (aqui) aqui.scrollIntoView({ block: 'center' });   // la lista se abre donde estás
}
// el botón de La Torre de la viñeta: aparta la presentación, abre la ventana y al seguir vuelve a ella (un toque en la viñeta no la cierra)
function ppHistoriaEnlaza(el) {
  const b = el.querySelector('.pp-his-torre'), v = el.querySelector('.pp-his-vineta');
  if (v) v.onclick = e => e.stopPropagation();
  if (b) b.onclick = e => { e.stopPropagation(); play('select'); el.hidden = true; ppHistoriaTorre(() => { el.hidden = false; }); };
  ppHistoriaCabeYa(el);
}
// la viñeta no puede pisar las tarjetas de debajo (LO NUEVO, AL FINAL): las tarjetas van justo debajo de ella (Pepins, 05-12-2026, reporte 117:
// boceto B, letra grande como la de las tarjetas). Solo si así taparan «Toca para empezar», su letra baja de punto en punto hasta que quepa,
// sin pasar de PP_HIS_LETRA_MIN. Medidas en la capa de 540 x 960 (offsetTop/offsetHeight: no les afecta la escala de la pantalla)
const PP_HIS_LETRA_MIN = 15, PP_HIS_HUECO = 16;
function ppHistoriaCabe(el) {
  const p = el.querySelector('.pp-his-vineta p'), lola = el.querySelector('.pp-pre-lola'), tarjetas = el.querySelector('.pp-pre-tarjetas');
  if (!p || !lola || !tarjetas || !lola.offsetHeight) return;   // sin pintar (oculta) no se mide: se queda el sitio del CSS
  const toca = el.querySelector('.pp-pre-toca');
  const coloca = () => { tarjetas.style.top = (lola.offsetTop + lola.offsetHeight + PP_HIS_HUECO) + 'px'; };
  const tapa = () => !!toca && tarjetas.offsetTop + tarjetas.offsetHeight > toca.offsetTop;
  coloca();
  for (let px = parseFloat(getComputedStyle(p).fontSize); tapa() && px > PP_HIS_LETRA_MIN; px--) { p.style.fontSize = (px - 1) + 'px'; coloca(); }
  if (tapa()) tarjetas.style.top = (toca.offsetTop - tarjetas.offsetHeight - PP_HIS_HUECO) + 'px';   // ni a 15 cabe: las tarjetas, siempre enteras
}
// al abrir la presentación y otra vez cuando acaba de cargar la letra (con otra letra la viñeta mide distinto)
function ppHistoriaCabeYa(el) {
  ppHistoriaCabe(el);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!el.hidden) ppHistoriaCabe(el); });
}
// el final de una región, una sola vez: lo que se añade a la ventana de «¡Mundo superado!». Devuelve el HTML (o '' si no toca).
function ppHistoriaFinal(dif) {
  const T = PP_P.T;
  if (T.hisFinal === undefined) {   // se decide una vez por partida: al volver de la tienda la ventana se rehace y el final tiene que seguir ahí
    const vistos = ppHistoriaVistos(), r = PP_HISTORIA.finalToca(T.d.mundo, dif, vistos, PP_HISTORIA_TEXTOS);
    T.hisFinal = r < 0 ? '' : `<div class="pp-his-final"><b>${tr('Fin del piso {n}: {nombre}', { n: r + 1, nombre: tr(PP_REGIONES[r].nombre) })}</b><p>${tr(PP_HISTORIA.final(r, PP_HISTORIA_TEXTOS))}</p></div>`;
    if (r >= 0) { SAVE.historiaFines = [...vistos, r + 1]; ppGuarda(); }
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
// «Vas por el mundo 3 de 10». Con el selector de regiones: «Región 2 · mundo 3 de 10» y, en el primer mundo de una región con truco, el truco
function ppPresentaVa(m) {
  const k = PP_SELECTOR.cartel(PP_REGIONES, m);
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
  return PP_SELECTOR.deRegion(fila, m).map(e => `<span class="pp-pre-${e}"></span>`).join('');
}
function ppPresentaHtml(m) {
  const M = PP_MUNDOS[m], nuevo = ppPresentaNuevo(m), fondo = PP_IMG[M.fondo], vineta = ppHistoriaVineta(m);
  const nombre = tr({ la: 'La {mundo}', los: 'Los {mundo}' }[M.art] || 'El {mundo}', { mundo: tr(M.nombre) });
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
  if (PP_CARGA.espera(PP_CARGA.deMundo(m), () => ppPresentaMundo(m, alCerrar), alCerrar)) return;   // el cartel lleva el fondo del mundo (js/comun/partida/carga-dibujos.js)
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
// Fans of Pop · LOLA SE VA SOLA, las reglas (tarea 813, idea de Pepins del 11-12-2026): qué globos de Lola se quitan solos, sin ¡VALE!, y
// cuánto tiempo se quedan. El tiempo sale de lo largo de la frase: 17 letras por segundo, lo de Netflix para adultos: 3-4 s una frase corta (ADR 404; Pepins
// lo eligió para que dé tiempo también a un niño que lee despacio), más un segundo para verla aparecer, entre 3 y 8 segundos.
// Sin reloj ni página: el reloj y la barrita, en lola-sola.js.
'use strict';
const PP_LOLA_SOLA = (() => {
  const LETRAS_POR_SEGUNDO = 17, VER_MS = 1000, MINIMO_MS = 3000, MAXIMO_MS = 8000;
  // milisegundos que se queda en pantalla una frase
  const ms = texto => Math.min(MAXIMO_MS, Math.max(MINIMO_MS, Math.round(VER_MS + (String(texto || '').length / LETRAS_POR_SEGUNDO) * 1000)));
  // ¿se va sola? No: la manita (`toque`, espera a que toques la burbuja), lo que se lee antes de tocar (`bloquea`: la tienda, la versión
  // importante), lo que trae su propio botón (`vale`: ¡Estrenar!) y los avisos que piden respuesta (`boton`: sin espacio para guardar).
  const seVaSola = f => !!f && !f.toque && !f.bloquea && !f.vale && !f.boton;
  // ¿se va ya porque se acabó el nivel en el que salió? Sí el consejo del nivel; no lo que explica una ventana (`encima`: victoria, mapa,
  // tienda, pase…), que sigue su tiempo (Pepins 11-12-2026). nivel: el nivel que se jugaba al salir el globo (null si no había ninguno).
  const acabaConElNivel = (f, nivel) => seVaSola(f) && !f.encima && !!nivel && !!nivel.hecho;
  return Object.freeze({ ms, seVaSola, acabaConElNivel, LETRAS_POR_SEGUNDO, MINIMO_MS, MAXIMO_MS });
})();
if (typeof module !== 'undefined') module.exports = PP_LOLA_SOLA;

;
// Fans of Pop · LOLA, la que explica el juego: sus consejos (PP_TUTO), su bocadillo abajo y cuándo habla. Reglas (Pepins, 19-11-2026, tras
// el informe de 5 probadores, tarea #140):
// · Un globo corto por momento (unas 8 palabras, sin palabras difíciles): cada consejo es UNA frase.
// · Nunca habla mientras juegas, y un globo por momento: lo que sale a mitad de un nivel (un combo…) o con Lola ocupada espera al
//   principio del nivel siguiente, antes del primer toque (así cada consejo sale donde tiene sentido).
// · Se va sola (tarea 813, Pepins 11-12-2026): sin ¡VALE! ni «Saltar», se queda unos segundos según lo larga que sea y se quita (reglas
//   en lola-sola-reglas.js, reloj en lola-sola.js); se puede seguir jugando y tocarla la quita antes. Los consejos se apagan en Opciones
//   y se repasan en la agenda. Las frases `toque` (la manita del nivel 1) esperan a que toques la burbuja. Solo lo que pide respuesta
//   (tienda, versión nueva, sin espacio) lleva botón: no se puede tocar nada más hasta pulsarlo (lo de detrás se oscurece, css/lola.css).
// · Los estrenos de los primeros pasos (ppLolaDice, js/comun/pantallas/primeros-pasos-juego.js) salen igual: traen un regalo.
// Los `encima` salen aunque haya una ventana abierta (tienda, pase…); con una ventana abierta, el globo va arriba para no tapar sus botones.
'use strict';
const PP_TUTO = {
  w1n1: [{ t: '¡Hola, soy Lola! Toca donde señala la manita.', toque: true }],
  w1n2: [{ t: '¡Haz pop! Caen también las de al lado.', toque: true }],   // por qué se hunden las demás (tarea #182)
  w1n3: [{ t: 'Arriba ves los toques que te quedan.' }],
  amigo: [{ t: '¡Un compañero! Te ayuda al llenar su barrita.' }],
  combo: [{ t: '¡Combo! Haz pop en 3 o más de golpe.' }],
  // la explicación entera (tarea 396), al empezar un nivel desde el 4 del Jardín (antes del primer combo); antes, la corta de arriba
  combos: [{ t: '¡Combos seguidos! Desde el x3, ganas monedas.' }],
  dificil: [{ t: 'Nivel difícil: muy pocos toques. ¡Piensa bien!' }],
  jefe: [{ t: '¡Nivel jefe! El CEO casi nunca falla.' }],
  nimNivel: [{ t: 'Por turnos en una fila. ¡La última pierde!' }],
  monedas: [{ t: '¡Monedas! Las ganas al pasar niveles nuevos.' }],
  zoom: [{ t: 'Tablero grande: pellizca para hacer zoom.' }],   // tarea 571: tableros de 7x7 o más
  modoPesadilla: [{ t: '¡Pesadilla! Tocar hunde, pero también levanta.' }],
  modoDificil: [{ t: 'Difícil: menos toques, doble de monedas.' }],
  duelo: [{ t: 'Por turnos en una fila. ¡La última pierde!' }],
  // los duelos nuevos (tarea 486, js/comun/nim/duelo-cruz.js): la regla de cada jefe y la barra de estrellas, la primera vez
  dueloTramo: [{ t: '¡Jefe! Desliza por burbujas seguidas, en fila o columna.' }],
  dueloCruz: [{ t: '¡Jefe final! Pop en las que quieras de una fila o columna.' }],
  dueloBarra: [{ t: 'Tus estrellas bajan mientras piensas. ¡No tardes!' }],
  // los jefes del Valle Arcoíris (tarea 152, Pepins 04-12-2026): la diagonal la primera vez y la manía de cada jefe (js/comun/nim/duelo-manias.js)
  diagonal: [{ t: '¡En el Valle también vale en diagonal!' }],
  mania_tope3: [{ t: 'Manía del jefe: como mucho 3 por turno.' }],
  mania_minimo2: [{ t: 'Manía del jefe: 2 o más por turno, si quedan.' }],
  mania_candado: [{ t: 'Manía del jefe: no repitas su línea.' }],
  mania_dorada: [{ t: 'Quien haga pop en la dorada repite turno.' }],
  mania_dosfilas: [{ t: 'Manía del jefe: puedes jugar en dos líneas.' }],
  mania_duras: [{ t: 'Las de nata del jefe aguantan un pop.' }],
  mania_rebrote: [{ t: 'Ojo: tras tu turno brota una burbuja.' }],
  mania_alreves: [{ t: '¡Al revés! Hoy gana quien haga la última.' }],
  // las manías del Espacio Profundo (tarea 748; js/comun/nim/duelo-manias-expande.js)
  mania_planeta: [{ t: 'Si haces pop en el planeta, cae también su anillo.' }],
  mania_gemelas: [{ t: 'Las gemelas caen juntas: quita una y cae su pareja.' }],
  mania_planetagemelas: [{ t: 'Planeta y gemelas a la vez. ¡Mira qué cae contigo!' }],
  // los retos del mundo y el pasaporte (tarea 152, A12; Pepins, 04-12-2026: «que Lola explique todo fácil siempre»; js/comun/retos/retos-vista.js)
  retosMapa: [{ t: '¡Mira arriba! Cada mundo tiene 3 retos.' }],
  retos: [{ t: 'Cada reto da monedas. ¡Con los 3, un sello!', encima: true }],
  pasaporte: [{ t: 'Un sello por mundo. ¡Con los 10, un premio!', encima: true }],
  retosTunel: [{ t: '¡Reto nuevo! Cuenta los pops que cruzan el túnel.', encima: true }],   // Mundo Píxel (tarea 717)
  retosAgujero: [{ t: '¡Reto nuevo! Cuenta los pops que salen por un agujero.', encima: true }],   // Espacio Profundo (tarea 753)
  memoria: [{ t: 'Mira en qué orden se hunden y repítelo.' }],
  memoriaDificil: [{ t: 'Difícil: no se hunden. ¡Repite la melodía!' }],   // tarea 423: solo se oye, a propósito
  w2n1: [{ t: 'Las de nata necesitan dos golpes.' }],
  w3n1: [{ t: 'Las heladas solo hacen pop si las tocas.' }],
  w4n1: [{ t: 'Si tocas una concha, solo hace pop ella.' }],
  w5n1: [{ t: 'Las de cereza necesitan tres golpes.' }],
  w6n1: [{ t: '¡Aquí está todo mezclado! Piensa cada toque.' }],
  w7n1: [{ t: 'El cohete levanta su fila. ¡Quítalo pronto!' }],
  w8n1: [{ t: 'Las burbujeantes hacen pop en todo su alrededor.' }],
  w9n1: [{ t: 'Un pétalo hace pop en toda su columna.' }],
  w10n1: [{ t: '¡El Espacio! Al final te espera el CEO espacial.' }],
  // el Valle Arcoíris (región 2, tarea 902): las aspas nuevas, la primera vez de su mundo (y su página de la agenda)
  w13n1: [{ t: 'El aspa de hielo solo se rompe si la tocas.' }],
  w15n1: [{ t: 'El aspa larga llega hasta el final de sus diagonales.' }],
  w16n1: [{ t: 'El camaleón cambia: de aspa a cruz y vuelta.' }],
  // el Mundo Píxel (región 3, tarea 614; frases de docs/pop/region-3/reglas.md): el túnel y la moneda, la primera vez de cada mundo
  w21n1: [{ t: 'Esta fila da la vuelta por los lados.' }],
  w22n1: [{ t: 'Ahora todas las filas dan la vuelta.' }],
  w23n1: [{ t: 'Lo de arriba sale por abajo.' }],
  w24n1: [{ t: '¡Ningún borde! Todo da la vuelta.' }],
  w25n1: [{ t: '¡Moneda! Te regala un toque.' }],
  w26n1: [{ t: 'El tesoro sale al segundo golpe.' }],
  w27n1: [{ t: 'El aspa también cruza el borde.' }],
  w28n1: [{ t: '¡Más cohetes y pétalos que nunca!' }],
  // las piezas de los compañeros antes de su mundo (tarea 730, `pocas` de mundos/regiones/r03-mundo-pixel.js), la primera vez que salen
  pocas_aspa: [{ t: '¡Aspas! Hacen pop en las esquinas.' }],
  pocas_petalo: [{ t: '¡Vuelven los pétalos! Hacen pop en su columna.' }],
  pocas_cohete: [{ t: '¡Vuelven los cohetes! Levantan su fila.' }],
  pocas_aspaGrande: [{ t: '¡Aspa grande! Llega más lejos.' }],
  w29n1: [{ t: '¡Todo a la vez! Piensa cada toque.' }],
  w30n1: [{ t: '¡El rey te espera al final!' }],
  // el Espacio Profundo (región 4, tarea 745; js/comun/mundos/regiones/espacio.js): el planeta y los agujeros gemelos, la primera vez de cada mundo
  w31n1: [{ t: '¡Planeta! Tócalo, o su hueco: su anillo hace pop.' }],   // «su hueco»: el planeta fantasma (tarea 804)
  w32n1: [{ t: 'Más planetas. Busca dónde pillan más burbujas.' }],
  w33n1: [{ t: 'Ojo: algunas aguantan tres golpes.' }],
  w34n1: [{ t: '¡Agujeros gemelos! Entras por uno, sales por otro.' }],
  w35n1: [{ t: 'El hielo solo se rompe si lo tocas a él.' }],
  w36n1: [{ t: 'Gominolas duras: tres golpes cada una.' }],
  w37n1: [{ t: 'Solo agujeros. Piensa por dónde sale la cruz.' }],
  w38n1: [{ t: '¡Todo mezclado! Planetas, agujeros, cohetes y pétalos.' }],
  w39n1: [{ t: 'Cada toque cuenta. Busca los planetas primero.' }],
  r4_planeta: [{ t: '¡Tu compañero salta a los planetas!' }],   // la primera vez que llevas a uno de los de planetas (ppTutorialesCompanerosR4, js/comun/mundos/habilidades-niveles.js; tarea 747)
  r4_agujero: [{ t: '¡Tu compañero salta junto a un agujero!' }],
  w40n1: [{ t: '¡El CEO de esta dimensión te espera al final!' }],
  // la regla de la Pesadilla del Valle Arcoíris (tarea 574, js/comun/mundos/pesadilla-lola.js): la primera vez de cada una; la manita señala una burbuja y brillan las que cambian
  pes_aspa: [{ t: '¡Aspa! Cambian las esquinas, no los lados.', toque: true }],
  pes_grande: [{ t: '¡Aspa grande! Llega a 2 casillas.', toque: true }],
  pes_larga: [{ t: '¡Aspa larga! Cambia toda la diagonal.', toque: true }],
  pes_damero: [{ t: 'Cada una es distinta: X es aspa, + es cruz.', toque: true }],
  pes_ocho: [{ t: '¡Aspa y cruz! Cambian las 8 de alrededor.', toque: true }],
  // alrededor del tablero (tarea 724, js/comun/dibujo/tablero-vida.js): las cositas y el compañero en todos los mundos; la tubería, en los píxel
  cositas: [{ t: '¡Toca las cositas del fondo! A veces dan monedas.' }],
  pixelTubo: [{ t: 'Tuberías: entra por una, sale por la otra.' }],
  // los escondidos de Duelos y Pesadilla del Mundo Píxel (tarea 723): la primera vez que entras con uno en el equipo (ppTutorialesEquipoR3, js/comun/mundos/habilidades-niveles.js)
  r3_teletransporte: [{ t: 'Con su botón, pasas una burbuja a otra fila.' }],
  r3_lag: [{ t: 'Su botón: el rival debe hacer 2 o más.' }],
  r3_encoger: [{ t: 'Su botón quita una burbuja a las filas largas.' }],
  r3_doblefila: [{ t: 'Su botón: este turno juegas en dos filas.' }],
  r3_pausa: [{ t: 'Su botón para la barra de estrellas un turno.' }],
  r3_fotosol: [{ t: 'Con su botón, ves la solución dos segundos.' }],
  r3_arranque: [{ t: 'Los toques buenos de la primera fila te salen gratis.' }],
  r3_guardar: [{ t: 'Su botón guarda. Púlsalo otra vez para volver.' }],
  r3_filasverdes: [{ t: 'Las filas verdes ya están bien.' }],
  r3_calorfrio: [{ t: 'Su barrita sube si vas bien y baja si no.' }],
  companeroAnima: [{ t: 'Tu compañero te da pistas. ¡Tócalo!' }],
  // el camino con vida del Mundo Píxel (tareas 718 a 721, js/comun/camino/camino-vida.js): al abrir un camino píxel la primera vez, al ver la moneda escondida o el compañero, y el premio de las 10 monedas
  caminoPixel: [{ t: '¡Este camino tiene secretos! Toca lo que flota.' }],
  caminoMoneda: [{ t: 'Cada mundo esconde una moneda. ¡Busca las 10!' }],
  caminoComp: [{ t: 'Tu compañero te espera junto al nivel 7.' }],
  monedasPixel: [{ t: '¡Las 10 monedas escondidas! Toma 100 monedas.' }],
  ayudas: [{ t: 'Abajo tienes ayudas. ¡No gastan toques!' }],
  ayudasDuelo: [{ t: 'Deshacer: vuelve atrás. Lupa: la jugada buena.' }],
  arcoiris: [{ t: '¡Un compañero en la burbuja arcoíris! Tócala primero.' }],   // tarea #354: dice que lleva un compañero dentro; tarea 420: «antes que las demás»
  escondidos: [{ t: 'Hay más compañeros escondidos en burbujas arcoíris.', encima: true, tira: true }],   // el primer rescate (Jardín 3), tarea #354
  trucoNim: [{ t: 'Truco: deja al rival filas iguales, por parejas.' }],
  despedidos: [{ t: 'En pesadilla tus compañeros no ayudan. ¡Solo tú!' }],
  popNuevo: [{ t: '¡Cada mundo que ganas te da su pop!', encima: true }],   // la biblioteca de pops (tarea 708, js/comun/pops/pops-ventanas.js)
  popsBiblioteca: [{ t: 'Haz pop con uno puesto: gana estrellas.', encima: true }],
  tienda: [{ t: 'Las perlas cuestan dinero de verdad. Si eres menor, pide permiso.', encima: true, abajo: true, bloquea: true }],   // precios honestos (tarea #177): este sí se lee antes de tocar
  sinCorazones: [{ t: 'Vuelve un corazón cada 30 minutos. ¡O llénalos aquí!', encima: true, abajo: true }],
  bote: [{ t: 'Los corazones de amigos esperan en el bote.', encima: true }],   // tarea 756
  invitar: [{ t: '¡Trae amigos! Nivel 10: premio para los dos.', encima: true }],   // tarea 756
  saltosGrande: [{ t: 'Tablero grande: tus compañeros tardan más en saltar.' }],   // tarea 699
  llenarDia: [{ t: 'Con monedas, solo una vez al día.', encima: true }],   // tarea 699
  regalo: [{ t: '¡Un regalo cada día! El del domingo es el mejor.', encima: true }],
  regaloSeguidos: [{ t: '¡Ven cada día! El día 7, regalo gordo.', encima: true }],   // días seguidos (tarea #383); el de arriba se va al quitar el regalo por día de la semana
  pase: [{ t: 'Pasa niveles nuevos y sube escalones con premio.', encima: true }],
  hucha: [{ t: 'La hucha se llena al pasar niveles. ¡Rómpela!', encima: true }],
  racha: [{ t: 'Gana sin fallar y empiezas con más toques.', encima: true }],
  equipoLleno: [{ t: 'Equipo lleno: elige quién descansa o compra un hueco.', encima: true }],
  // la raid entre todos (tarea 448; Pepins 28-11-2026: «Lola tendrá que hacer un tutorial»): un globo en cada momento, la primera vez
  raid: [{ t: '¡La RAID! Un tablero gigante que vaciamos entre todos.' }],   // al entrar (js/modos/raid/adaptadores/pantalla.js)
  raidCerca: [{ t: 'Haz pop aquí. Tus toques vuelven solos.' }],                 // al acercarte
  raidSinToques: [{ t: '¡Sin toques! Espera o pide ayuda a tus amigos.' }],      // al quedarte sin toques (js/modos/raid/adaptadores/sucesos.js)
  raidJefe: [{ t: '¡Baja el jefe CEO! Tócale para pegarle.' }],                  // cuando el CEO baja a pelear
  // las reglas 2 de la raid (tarea 626): cada cosa nueva la primera vez (js/modos/raid/aplicacion/consejos.js y adaptadores/sorpresa-vista.js)
  raidDeposito: [{ t: 'Caben 100 toques. Se llenan en una hora.' }],
  raidCaramelo: [{ t: 'El caramelo es duro: necesita 3 pops.' }],
  raidPinchos: [{ t: 'Pinchos: 2 toques con el dedo, gratis con ayuda.' }],
  raidCristal: [{ t: 'El cristal solo se rompe con tu dedo.' }],
  raidSorpresa: [{ t: '¡Una burbuja sorpresa! Siempre trae un regalito.' }],     // al cerrar la ventana de su premio
  raidHielo: [{ t: 'El hielo solo se rompe si lo tocas a él.' }],                // reglas 3 (tarea 656): la primera vez que se ve cada cosa
  raidBurbujeante: [{ t: '¡Perlas del mar! Hacen pop en todo su alrededor.' }],
  raidPetalo: [{ t: '¡Un pétalo! Hace pop hacia arriba y hacia abajo.' }],
  raidMolinillo: [{ t: '¡Un molinillo! Hace pop en diagonal.' }],
  raidCohete: [{ t: '¡Un cohete! Despega hacia los lados.' }],
  raidConcha: [{ t: '¡Una concha! Tiene una perlita: te da 1 toque.' }],
  // la carrera de globos (tarea 125; Pepins: «Lola lo explica todo»), al abrir su ventana la primera vez (js/comun/carrera/carrera-vista.js); lo demás lo narra dentro (carrera-narra.js)
  carrera: [{ t: '¡Carrera de globos! Los 5 primeros ganan premio.', encima: true }],
};
// ¿este globo deja la pantalla oscura y sin responder hasta pulsar su botón? (tarea #248). Desde la tarea 813 solo lo que pide respuesta
// (la tienda, que habla de dinero; la versión nueva; sin espacio): lo que se va solo deja jugar, y la manita espera el toque sin oscurecer.
const ppLolaBloquea = f => !f.toque && !PP_LOLA_SOLA.seVaSola(f);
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
  // ppPrimerosEspera: tarea #140. ppPrimerosDespues (tarea 684): en los niveles 1 a 3 de una partida nueva, un globo por nivel; lo demás no
  // se dice ni se guarda: lo vuelve a pedir su motivo más adelante (cada victoria, cada nivel, cada vez que se abre el camino)
  if (!PP_TUTO[k] || SAVE.tuto[k] || ppPrimerosEspera(k) || ppPrimerosDespues(k)) return;
  if (SAVE.sinConsejos) { fire('pp-lola-callada', k); return; }   // con los consejos apagados, la agenda de Lola lo apunta como página nueva (js/comun/agenda/agenda-juego.js, tarea 588)
  // un globo por momento. Los `encima` explican la ventana que se acaba de abrir: si Lola está ocupada, salen la próxima vez que se abra
  const ventana = !!PP_TUTO[k][0].encima, ocupada = !!PP_LOLA.actual || PP_LOLA.cola.length > 0;
  if (ventana ? ocupada : ocupada || ppLolaEnJuego()) { if (!ventana && !PP_LOLA.espera.includes(k)) PP_LOLA.espera.push(k); return; }
  SAVE.tuto[k] = true; ppGuarda();
  PP_LOLA.cola.push(...PP_TUTO[k]);
  if (!ppCortActiva()) ppLolaSiguiente();   // con la cortinilla del jefe puesta, Lola espera a que acabe (ppEmpiezaNivel)
}
// el principio de un nivel (lo llama ppEmpiezaNivel): Lola dice el ÚLTIMO consejo que esperaba, si no está hablando, y olvida los demás.
// Un consejo espera como mucho hasta el principio del nivel siguiente (tarea 813, Pepins 11-12-2026: jugando rápido se acumulaban y
// llegaban mundos después): el olvidado no se apunta como visto, así que vuelve cuando vuelva a pasar lo que explica, y la agenda lo
// apunta como página nueva (el aviso 'pp-lola-callada', js/comun/agenda/agenda-juego.js).
function ppLolaMomento() {
  const olvida = PP_LOLA.espera, k = olvida.pop(); PP_LOLA.espera = [];
  const libre = !ppLolaEnJuego() && !PP_LOLA.actual && !PP_LOLA.cola.length;
  if (k && !libre) olvida.push(k);
  for (const o of olvida) fire('pp-lola-callada', o);
  if (k && libre) ppTutorial(k);
}
// la cortinilla de duelo tapa la pantalla: lo que Lola estuviera diciendo se guarda para después (Pepins, 16-11-2026, tarea #71)
function ppLolaAparca() {
  if (!PP_LOLA.actual) return;
  PP_LOLA.cola.unshift(PP_LOLA.actual); PP_LOLA.actual = null; $pp('#pp-lola').hidden = true; PP_LOLA_RELOJ.para();
}
function ppLolaSiguiente() {
  const caja = $pp('#pp-lola'), f = PP_LOLA.cola.shift();
  PP_LOLA.actual = f || null;
  if (!f) { caja.hidden = true; PP_LOLA_RELOJ.para(); return; }
  const sola = PP_LOLA_SOLA.seVaSola(f);   // se quita sola: sin ¡VALE! ni «Saltar» (tarea 813)
  const cara = $pp('#pp-lola-cara'); cara.innerHTML = ''; cara.appendChild(ppMiniatura('sl-lola', f.centro ? 140 : 92));
  $pp('#pp-lola-texto').textContent = f.ya ? f.t : tr(f.t);   // ya: llega traducido (ppLolaDice)
  $pp('#pp-lola-vale').textContent = tr(f.vale || '¡VALE!'); $pp('#pp-lola-vale').hidden = !!f.toque || sola;   // vale: otro botón (¡Estrenar!, tarea 729)
  $pp('#pp-lola-vale').classList.toggle('pp-lola-rosa', !!f.vale);   // ese otro botón, rosa (Pepins 09-12-2026)
  // los estrenos traen regalo: no se saltan. luego: en vez de «Saltar», un botón que solo cierra este globo (tarea 729)
  const saltar = $pp('#pp-lola-saltar'); saltar.textContent = tr(f.luego || 'Saltar'); saltar.hidden = sola || (!!f.ya && !f.luego);
  // con botón no se puede tocar nada más hasta pulsarlo (Pepins, 19-11-2026: así sabes que lo has leído); sale encima de las ventanas
  caja.classList.toggle('pp-encima', !!f.encima || !f.toque); caja.classList.toggle('pp-bloquea', ppLolaBloquea(f)); caja.classList.toggle('pp-sola', sola);
  // centro: ventana grande en el medio con título en vez de «Lola» (la versión importante, tarea 777: Pepins 14-12-2026, opción A)
  caja.classList.toggle('pp-centro', !!f.centro); $pp('#pp-lola-nombre').textContent = f.titulo || tr('Lola');
  caja.classList.toggle('pp-abajo', !!f.abajo); caja.classList.toggle('pp-tira', !!f.tira);   // dónde va sobre una ventana: abajo (la tienda) o en una tira fina arriba (la victoria); tarea 477: que no tape títulos ni la X
  caja.hidden = false; caja.classList.remove('pp-entra'); void caja.offsetWidth; caja.classList.add('pp-entra');
  play('ppPista');
  caja.onclick = PP_LOLA_RELOJ.toca; PP_LOLA_RELOJ.empieza(sola ? f : null);   // tocar el globo lo quita antes
}
// la frase que espera a que toques una burbuja
function ppLolaToque() { if (PP_LOLA.actual && PP_LOLA.actual.toque) ppLolaSiguiente(); }
function ppLolaCierra() { PP_LOLA.cola = []; PP_LOLA.actual = null; PP_LOLA_RELOJ.para(); const c = $pp('#pp-lola'); if (c) c.hidden = true; }
// «Saltar»: Lola se calla y no da más consejos (se encienden otra vez en Opciones). Lo que quedaba por decir se olvida.
function ppLolaSalta() {
  SAVE.sinConsejos = true; ppGuarda();
  PP_LOLA.espera = []; PP_LOLA.cola = PP_LOLA.cola.filter(f => f.ya);   // los estrenos que esperaban, sí
  ppLolaSiguiente();
}

;
// Fans of Pop · LOLA SE VA SOLA, el reloj (tarea 813; reglas en lola-sola-reglas.js): el globo que no pide respuesta se queda su tiempo
// y se va solo, sin que se vea cuánto le queda (Pepins 11-12-2026: el tiempo es secreto, sin barrita). Tocarlo lo quita antes, y el consejo de un nivel se va en cuanto el nivel se acaba.
// El tiempo solo corre mientras se ve: con una ventana encima (Lola espera escondida, css/lola.css) o con la app en segundo plano, se para.
'use strict';
const PP_LOLA_RELOJ = (() => {
  const PASO_MS = 100, SALIDA_MS = 250;
  let f = null, nivel = null, queda = 0, id = 0, antes = 0;
  const caja = () => $pp('#pp-lola');
  const jugando = () => (PP_P && PP_P.T && !PP_P.T.hecho ? PP_P.T : null);   // el nivel que se está jugando, si hay uno
  const seVe = c => !c.hidden && !document.hidden && getComputedStyle(c).visibility === 'visible';
  function para() { clearInterval(id); id = 0; f = null; }
  // se va: baja con su animación y entra lo siguiente que tenga que decir Lola
  function vete() {
    const era = f, c = caja(); para();
    if (!era || PP_LOLA.actual !== era) return;
    c.classList.add('pp-lola-sale');
    setTimeout(() => { c.classList.remove('pp-lola-sale'); if (PP_LOLA.actual === era) ppLolaSiguiente(); }, SALIDA_MS);
  }
  function tic() {
    const ahora = performance.now(), paso = ahora - antes; antes = ahora;
    if (PP_LOLA.actual !== f) { para(); return; }
    nivel = nivel || jugando();   // el nivel puede empezar con el globo ya fuera (el de los corazones amarillos sale antes)
    if (PP_LOLA_SOLA.acabaConElNivel(f, nivel)) { vete(); return; }
    if (!seVe(caja())) return;
    queda -= paso;
    if (queda <= 0) vete();
  }
  // frase: el globo que acaba de salir; null si no se va solo (para el reloj)
  function empieza(frase) {
    para();
    if (!frase) return;
    f = frase; nivel = jugando(); queda = PP_LOLA_SOLA.ms($pp('#pp-lola-texto').textContent); antes = performance.now();
    id = setInterval(tic, PASO_MS);
  }
  // tocar el globo lo quita antes (solo los que se van solos)
  function toca() { if (f && PP_LOLA.actual === f) vete(); }
  return Object.freeze({ empieza, para, toca });
})();

;
// Fans of Pop · Lola cuenta que la versión nueva de la app ya está bajada (tarea 729, ADR 372, opción C que eligió Pepins el 09-12-2026):
// «¡Ya tengo la versión nueva! Toca para estrenarla.» con ¡Estrenar! (reinicia en la nueva, ACTUALIZAR.instalar de core) y Luego (lo vuelve a
// contar la próxima vez que se abra la app). Lo avisa core (core/js/sistema/actualizar.js) con el hook 'actualizacion-lista'.
// VERSIÓN IMPORTANTE (tarea 777, ADR 391): hook 'actualizacion-obligatoria'. Lola dice que hay que actualizar, sin «Luego» y con un solo botón, ¡Actualizar ya!, que
// abre la pantalla de Google (ACTUALIZAR.actualizarYa). Mientras sea obligatoria no se da nunca por dicha: si el globo se cierra (atrás, otra pantalla) o el
// jugador cierra la pantalla de Google, Lola lo vuelve a pedir en la portada o el camino. Si Google no puede, se suelta y se juega.
// Solo en la portada o en el camino, nunca jugando (sala, duelo, memoria, raid): espera hasta que se vuelva a uno de los dos. Si otra pantalla
// vacía la cola de Lola antes de que lo diga (ppLolaCierra), lo vuelve a poner.
'use strict';
const PP_ACTUALIZA = {
  CALMA: ['titulo', 'mapa'],
  espera: null, frase: null, dicha: false, obligar: false, abriendo: false,
  // ¿qué toca ahora? 'dicha' (ya se enseñó), 'esperar' (Lola en cola, o jugando) o 'decir'
  paso: (pantalla, frase, actual, cola) => {
    if (frase && actual === frase) return 'dicha';
    if (frase && cola.includes(frase)) return 'esperar';
    return PP_ACTUALIZA.CALMA.includes(pantalla) ? 'decir' : 'esperar';
  },
};
// sin «luego»: no se puede saltar. Mientras se abre la pantalla de Google no se vuelve a poner el globo.
// En una ventana grande en el centro con título (centro, Pepins 14-12-2026: el globo de abajo se quedaba pequeño para algo que bloquea).
PP_ACTUALIZA.fraseObligar = () => ({ titulo: tr('¡Versión nueva importante!'), t: tr('Actualiza para seguir jugando.'), centro: true, ya: true, encima: true, bloquea: true,
  vale: '¡Actualizar ya!', alVale: () => { PP_ACTUALIZA.abriendo = true; return ACTUALIZAR.actualizarYa().then(PP_ACTUALIZA.tras); } });
// lo que dijo Google: 'aceptada' (se reinicia sola: no se vuelve a pedir), 'cerrada' (se vuelve a pedir) o 'fallo' (se suelta y se juega)
PP_ACTUALIZA.tras = res => {
  if (res === 'aceptada') return;
  PP_ACTUALIZA.abriendo = false; PP_ACTUALIZA.frase = null;
  if (res === 'fallo') { PP_ACTUALIZA.obligar = false; PP_ACTUALIZA.dicha = true; clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; }
};
function ppLolaActualizaMira() {
  if (PP_ACTUALIZA.abriendo) return;
  const paso = PP_ACTUALIZA.paso(PP_PANT.actual, PP_ACTUALIZA.frase, PP_LOLA.actual, PP_LOLA.cola);
  if (paso === 'dicha') {   // la obligatoria nunca se da por dicha: sigue mirando por si se cierra el globo
    if (!PP_ACTUALIZA.obligar) { clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; PP_ACTUALIZA.dicha = true; }
    return;
  }
  if (paso !== 'decir') return;
  PP_ACTUALIZA.frase = PP_ACTUALIZA.obligar ? PP_ACTUALIZA.fraseObligar() : { t: tr('¡Ya tengo la versión nueva! Toca para estrenarla.'), ya: true, encima: true,
    bloquea: true, vale: '¡Estrenar!', luego: 'Luego', alVale: () => ACTUALIZAR.instalar() };
  PP_LOLA.cola.push(PP_ACTUALIZA.frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
}
function ppLolaActualiza() {
  if (PP_ACTUALIZA.espera || PP_ACTUALIZA.dicha) return;
  ppLolaActualizaMira();
  PP_ACTUALIZA.espera = setInterval(ppLolaActualizaMira, 1000);
}
if (typeof hook === 'function') hook('actualizacion-obligatoria', () => { PP_ACTUALIZA.obligar = true; PP_ACTUALIZA.dicha = false; ppLolaActualiza(); return 'lola'; });
if (typeof hook === 'function') hook('actualizacion-lista', () => { ppLolaActualiza(); return 'lola'; });   // devolver texto le dice a core que el juego lo cuenta (sin hook: los tests)
if (typeof module !== 'undefined') module.exports = PP_ACTUALIZA;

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
// ¿se puede tocar el panel ahora? En un nivel, en pesadilla o en un duelo del camino (tarea 343), con el panel a la vista y sin ganar aún:
// ganado, el cartel de «¡Toques extra!» tapa los toques y el bocadillo no se podría cerrar (reporte de Pepins, 05-12-2026)
const ppExplicaVale = () => PP_PANT.actual === 'sala' && !!PP_P && !!PP_P.T && !PP_P.T.hecho;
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
  if (ppPulsarToca(ppEquipoNivel(PP_P.T.d)[k], k)) { ppExplicaCierra(); play('select'); return true; }   // nueva dificultad: uno listo se activa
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
  const c = ppPulsarAyuda(id, T) || PP_EXPLICA.cuando(ppFxNivel(id), { lo: T.lo, usado: !!T.habP && !ppHabLeQueda(T, id), veces: PP_HAB.usosDe(ppFxDe(id), PP_HAB_USOS_LO), carga: PP_P.carga[id] });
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
  // Las casillas de datos. `r` = { duelo, toques, minimo, piensa, porEstrella, seg, intento }. En un duelo no hay toques ni mínimo: sale lo que has
  // pensado en tus turnos (`piensa`, lo que ha bajado la barra de estrellas; tarea 798).
  datos(r) {
    const propias = r.duelo ? [['piensa', PP_VICTORIA.reloj(r.piensa)]] : [['toques', String(r.toques)], ['minimo', String(r.minimo)]];
    const todas = propias.concat([['tiempo', PP_VICTORIA.reloj(r.seg)], ['intento', String(Math.max(1, r.intento || 1))]]);
    return Object.freeze(todas.map(([clave, valor]) => Object.freeze({ clave, valor })));
  },
  // La frase de debajo de las casillas: el piropo si lo has bordado, o qué hace falta para las 3 estrellas
  frase(r) {
    if (r.duelo) return Object.freeze((r.piensa || 0) < r.porEstrella ? { clave: 'rapido' } : { clave: 'enMenos', t: PP_VICTORIA.reloj(r.porEstrella) });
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
  // `pintados`: si se ven los marcos pintados (siempre en el juego); los fondos claros (con tinta) se hicieron para ellos y sin ellos no salen.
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
const PP_VIC_ROTULO = { toques: 'Toques', minimo: 'Mejor marca', piensa: 'Tu tiempo', tiempo: 'Tiempo', intento: 'Vez' };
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
  const b = T.nim && T.nim.barra;   // la barra de estrellas del duelo (js/comun/nim/duelo-estrellas.js)
  return { duelo: !!T.nim, toques: T.toques, minimo: T.minimo, piensa: b ? b.gastado : 0, porEstrella: b ? b.seg : 60, seg: T.seg || 0, intento: T.intento || 1 };
}
function ppVictoriaFrase(r) {
  const f = PP_VICTORIA.frase(r);
  if (f.clave === 'minimo') return tr('¡Con los toques justos!');
  if (f.clave === 'rapido') return tr('¡Rapidísimo!');
  if (f.clave === 'enMenos') return tr('Las 3 estrellas: en menos de {t}', { t: f.t });
  return f.n === 1 ? tr('Las 3 estrellas: en 1 toque') : tr('Las 3 estrellas: en {n} toques', { n: f.n });
}
function ppVictoriaDatos(r) {
  return '<div class="pp-vic-datos">' + PP_VICTORIA.datos(r).map(d => `<div class="pp-vic-dato"><small>${tr(PP_VIC_ROTULO[d.clave])}</small><b>${d.valor}</b></div>`).join('') + '</div>';
}
// las monedas del nivel (suben contando) con el compañero celebrando al lado y el hueco del botón de doblarlas; debajo, de dónde
// salen (nivel y toques de sobra); y, si toca, el cofre de siempre (2.ª vuelta, tarea #157)
// `corta`: sin el desglose (tarea 684)
function ppVictoriaPremio(T, corta = false) {
  const p = T.premio;
  if (!p) return '';
  const monedas = p.monedas ? `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, true)}<p class="pp-premio pp-vic-premio">+<span class="pp-precio">${ppIcono('i-moneda', 40)}<span class="pp-vic-cuenta" data-total="${p.monedas}">0</span></span></p><span class="pp-vic-doble-hueco"></span></div>`
    + (corta ? '' : `<div class="pp-vic-premio-fila pp-vic-fila-baja">${ppVicDesglose(p)}</div>`) : '';
  return monedas + ppPremioHtml({ monedas: 0, cofre: p.cofre, perlas: p.perlas });
}
// la parte de arriba: rayos, destellos, estrellas, el nivel y la palabra grande
function ppVictoriaCabeza(clase, estrellas, nivel, palabra) {
  return `<div class="pp-vic pp-vic-${clase}"><div class="pp-vic-rayos"></div><div class="pp-vic-brillos"></div>${ppEstrellasHtml(estrellas)}`
    + `<p class="pp-vic-nivel">${nivel || ''}</p><h2>${palabra}</h2></div>`;
}
// La ventana entera de victoria. `titulo`: si no se pasa, la nota según las estrellas.
// En los niveles 1 y 2 de una partida nueva, la CORTA (tarea 684): estrellas, datos y monedas, sin vídeo, racha, pase, compartir ni tienda.
function ppVictoriaHtml(T, titulo) {
  const r = ppVictoriaResumen(T), nota = PP_VICTORIA.nota(T.estrellas), cabeza = ppVictoriaCabeza(nota, T.estrellas, T.titulo, titulo || tr(PP_VIC_NOTA[nota]));
  if (ppVictoriaEsCorta(T)) return cabeza + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}${ppVictoriaPremio(T, true)}</div>`;
  return cabeza
    + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}<p class="pp-vic-frase">${ppVictoriaFrase(r)}</p>${ppVictoriaPremio(T)}${ppVicExtras(T)}${ppFeriaLinea(T)}${ppEventoLinea(T)}${PP_CARRERA_JUEGO.linea(T)}${ppPaseLinea(T)}${ppComboLinea(T)}</div>`;
}
// ¿victoria corta? (ppPrimerosCorta, js/comun/pantallas/primeros-pasos-juego.js; las reglas, en primeros-pasos.js)
const ppVictoriaEsCorta = T => ppPrimerosCorta(T);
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
// lo que dobla el anuncio: las monedas del nivel y, si toca, las del cofre de estrellas (tarea 368, Pepins 12-12-2026)
const ppVictoriaDoblable = T => (T.premio ? (T.premio.monedas || 0) + (T.premio.cofre || 0) : 0);
// doblar las monedas del nivel viendo un anuncio (una vez por nivel ganado); grande y a lo ancho del panel
function ppVictoriaDoble(t, T) {
  const hueco = t.querySelector('.pp-vic-doble-hueco'), m = ppVictoriaDoblable(T);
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
  const m = ppVictoriaDoblable(T), n = T.premio.monedas || 0, cofre = T.premio.cofre || 0;
  T.doblado = true; SAVE.monedas += m; ppGuarda(); play('ppPremio');
  ppVicCuenta(t.querySelector('.pp-vic-cuenta'), n, n * 2, 0.6, 0);
  const lineaCofre = t.querySelector('.pp-cofre .pp-sub');   // el cofre, también doblado
  if (cofre && lineaCofre) lineaCofre.innerHTML = `<b>${tr('¡Cofre!')}</b> +${ppMonedasHtml(cofre * 2)}${T.premio.perlas ? ' +' + ppPerlasHtml(T.premio.perlas) : ''}`;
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
  if (ppVictoriaEsCorta(T)) return;   // la corta, solo con SIGUIENTE (tarea 684)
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
function ppVicFondo(estrellas, mundo) { return ppVicFondoPon(PP_VICTORIA.fondo(estrellas, Math.random(), mundo)); }   // los fondos claros de mundo se hicieron para los marcos pintados (js/comun/victoria/victoria-marco.js)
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
  img.src = ppDibujoRuta(ico); img.alt = '';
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
const PP_VIC_ZOOM_MIN = 0.6;   // lo más que se encoge la ventana de victoria para caber de alto
function ppVicEncaja(t) {
  requestAnimationFrame(() => {
    if (!t.isConnected || !t.classList.contains('pp-gana')) return;
    ppVicMide(t);
    ppVicRed(t);
  });
}
// mide con el alto de la ventana y decide: caben, se aprieta, se encoge o se desplaza (la parte vieja de ppVicEncaja)
function ppVicMide(t) {
  const m = t.parentElement, cs = getComputedStyle(m);
  const libre = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  t.style.setProperty('--vic-zoom', '1'); t.classList.remove('pp-vic-rueda');
  if (t.scrollHeight <= libre) return;
  t.classList.add('pp-vic-justa');
  if (t.scrollHeight <= libre) return;
  const zoom = libre / t.scrollHeight;
  t.style.setProperty('--vic-zoom', String(Math.max(PP_VIC_ZOOM_MIN, zoom)));
  t.classList.toggle('pp-vic-rueda', zoom < PP_VIC_ZOOM_MIN);   // ni encogida cabe: que se desplace (css/victoria.css)
}
/* ---------- red de seguridad: SIGUIENTE siempre a la vista (tarea 830) ---------- */
// En un iPad con Safari la victoria del nivel 3 no se podía pasar: el botón SIGUIENTE quedaba fuera de la pantalla. El encogido de arriba mide
// con zoom, que cada navegador cuenta a su manera, y puede dar por bueno lo que no cabe. Esta red no mide nada: mira con IntersectionObserver
// si SIGUIENTE se VE de verdad en la pantalla y, si no, pone la ventana a desplazarse con SIGUIENTE fijo abajo (css/victoria.css).
const PP_VIC_RED_MS = 1600;   // tras la entrada (0,5 s) y el temblor de las 3 estrellas (hasta 1,45 s): antes, el botón aún no está en su sitio
const PP_VIC_RED_VISTO = 0.98;   // fracción del botón que tiene que verse
const ppVicRedPlazo = new WeakMap();
function ppVicRed(t) {
  clearTimeout(ppVicRedPlazo.get(t));
  ppVicRedPlazo.set(t, setTimeout(() => {
    const b = t.isConnected && t.offsetHeight > 0 && t.querySelector(':scope > .pp-btn');   // sin ventana a la vista no hay nada que vigilar
    if (!b || typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver(es => {
      io.disconnect();
      if (t.isConnected && es[es.length - 1].intersectionRatio < PP_VIC_RED_VISTO) t.classList.add('pp-vic-rueda');
    });
    io.observe(b);
  }, PP_VIC_RED_MS));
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
  // y las corta más grandes para que entren enteras (reporte 102). El de Aurora lleva la cabaña y la montaña en el centro de arriba:
  // su corte izquierdo llega hasta pasada la montaña para que no se repitan en el vaivén (tarea 615). El del Mirador corta arriba
  // por debajo de la nube del lado izquierdo (salía tres veces) y el de la Lavanda deja de lado solo el tubo liso entre el lazo y la
  // flor (el vaivén partía flores y lazos por la mitad) (tarea 575)
  const CORTES = Object.freeze({ '': Object.freeze([164, 164, 164, 164]), sakura: Object.freeze([190, 170, 164, 280]),
    aurora: Object.freeze([164, 150, 164, 312]), mirador: Object.freeze([280, 164, 164, 164]),
    lavanda: Object.freeze([274, 164, 212, 164]) });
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
// y tres de las cositas que flotan en ese mundo en las esquinas. Encima va el marco que pintó Yoshi para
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
  // región 2 «Valle Arcoíris» (tarea 575): los marcos de Yoshi que eligió Pepins (la semilla 7 en los diez); el de código queda por si no cargan
  'fondo-prado': pvMarco('#7bd88f', '#3fae5d', 'hojas', ['f-mariposa', 'f-mariquita', 'f-conejito']),
  'fondo-molinos': pvMarco('#e8d28a', '#c9a23c', 'luces', ['f-harina', 'f-espiga', 'f-ratoncito']),
  'fondo-lago': pvMarco('#6fc8f0', '#2f8fc8', 'olas', ['f-pato', 'f-ranita', 'f-nenufar']),
  'fondo-huerto': pvMarco('#b98a5a', '#7a4f2a', 'hojas', ['f-fresa', 'f-zanahoria', 'f-tomate']),
  'fondo-girasoles': pvMarco('#ffd04d', '#d99a00', 'petalos', ['f-girasol', 'f-pipa', 'f-pollito']),
  'fondo-colmena': pvMarco('#ffd966', '#e0a800', 'glaseado', ['f-abeja', 'f-tarromiel', 'f-gotamiel']),
  'fondo-puente': pvMarco('#d8c8a0', '#a08a5a', 'hojas', ['f-barquito', 'f-koi', 'f-piedrita']),
  'fondo-mirador': pvMarco('#f5e6b8', '#c9a86a', 'nubes', ['f-globo', 'f-nube', 'f-cometa']),
  'fondo-lavanda': pvMarco('#c9a8f0', '#8f6ad0', 'petalos', ['f-lavanda', 'f-vela', 'f-luna']),
  'fondo-cascada': pvMarco('#8fe3f0', '#3fb5d0', 'olas', ['f-arcoiris', 'f-gota', 'f-cristal']),
  // región 3 «Mundo Píxel» (tarea 615): marcos en píxeles de Yoshi que Pepins eligió el 08-12-2026; el de código queda por si no cargan
  'fondo-cueva': pvMarco('#8fd8f5', '#3a8fc8', 'estrellas', ['f-gema', 'f-murcielago', 'f-vagoneta']),
  'fondo-selva': pvMarco('#7be07a', '#2f9e3a', 'hojas', ['f-tucan', 'f-monito', 'f-platano']),
  'fondo-desierto': pvMarco('#f5df8a', '#c9a23c', 'luces', ['f-cactus', 'f-camellito', 'f-palmerita']),
  'fondo-volcan': pvMarco('#b6ec7c', '#5fa83a', 'luces', ['f-dino', 'f-huevodino', 'f-llamita']),
  'fondo-aurora': pvMarco('#bfe4ff', '#5a9fe0', 'nubes', ['f-muneco', 'f-foca', 'f-trineo']),
  'fondo-tesoro': pvMarco('#a8e86a', '#4f9a2a', 'olas', ['f-loro', 'f-ancla', 'f-monedita']),
  'fondo-juguetes': pvMarco('#9fe07a', '#e07aa0', 'luces', ['f-ositojuguete', 'f-peonza', 'f-robotin']),
  'fondo-biblioteca': pvMarco('#8fe09a', '#3fa85a', 'estrellas', ['f-buho', 'f-libro', 'f-pocion']),
  'fondo-arcade': pvMarco('#4fd1e8', '#1f9fbf', 'luces', ['f-mando', 'f-joystick', 'f-ficha']),
  'fondo-castillo': pvMarco('#8fdc6a', '#4c9f2f', 'estrellas', ['f-dragoncito', 'f-escudo', 'f-llave']),
  // región 4 «Espacio Profundo» (tarea 746): los marcos de Yoshi que eligió Pepins; el de código queda por si no cargan
  'fondo-nebulosa': pvMarco('#ffc4e1', '#e87fb4', 'nubes', ['f-nebulosa-nube', 'f-nebulosa-estrellita', 'f-nebulosa-planetita']),
  'fondo-anillos': pvMarco('#f7e08a', '#c9a23c', 'estrellas', ['f-anillos-planeta', 'f-anillos-estrella', 'f-anillos-luna']),
  'fondo-meteoritos': pvMarco('#ffd08a', '#d98a2f', 'estrellas', ['f-meteoritos-fugaz', 'f-meteoritos-chispa', 'f-meteoritos-roca']),
  'fondo-estacion': pvMarco('#bfd8f5', '#5f8fc8', 'luces', ['f-estacion-astronauta', 'f-estacion-capsula', 'f-estacion-panel']),
  'fondo-cometa': pvMarco('#bfe4ff', '#5a9fe0', 'nubes', ['f-cometa-cometa', 'f-cometa-copo', 'f-cometa-cristal']),
  'fondo-asteroides': pvMarco('#ffb0cf', '#e06a9a', 'luces', ['f-asteroides-asteroide', 'f-asteroides-cohete', 'f-asteroides-roquita']),
  'fondo-agujero': pvMarco('#7fe8d0', '#2fa890', 'estrellas', ['f-agujero-gemelas', 'f-agujero-remolino', 'f-agujero-portal']),
  'fondo-galaxia': pvMarco('#ff9fc8', '#e0608f', 'estrellas', ['f-galaxia-espiral', 'f-galaxia-estrella', 'f-galaxia-planeta']),
  'fondo-jardin-estrellas': pvMarco('#fff29a', '#d9b61f', 'estrellas', ['f-jardin-estrellas-brote', 'f-jardin-estrellas-florestrella', 'f-jardin-estrellas-luciernaga']),
  'fondo-portal': pvMarco('#ffe08a', '#c9962c', 'estrellas', ['f-portal-estrella', 'f-portal-luna', 'f-portal-portal']),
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
// la imagen del marco pintado del nivel `T` (null si no es de un mundo): el del Jardín es img-liso/vm-jardin.png
function ppVicMarcoImg(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return M && PP_VIC_MARCOS[M.fondo] ? ppDibujoRuta(M.fondo.replace(/^fondo-/, 'vm-')) : null;
}
// el nombre del marco ('sakura' de img-liso/vm-sakura.png): con él se eligen sus cortes (js/comun/victoria/victoria-marco-montaje.js)
const ppVicMarcoNombre = src => (/vm-([a-z]+)\.png(\?|$)/.exec(src) || [])[1] || '';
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
  const src = ppVicMarcoImg(T);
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
// · ppBotonSaltarJefe(t, d): el botón rosa «ABRIR MUNDO n · 40 perlas» en la ventana de perder con el jefe (ppNimFin, js/comun/nim/nimnivel.js).
// · Las ventanas: «¿Abrir la Pastelería?» (o «Te faltan N perlas»), y «¡Mundo abierto!» con ¡VAMOS! al mapa del mundo nuevo.
'use strict';
// lo que dice la regla del jefe que se acaba de perder (los fallos ya cuentan este)
const ppSaltoOferta = d => PP_SALTO.ofrece({ jefe: d.jefe, dif: d.dif, toca: PP_AVANCE.ofrecible(ppAvanceEstado(), ppAvanceCfg(), d.mundo), mundo: d.mundo, fallos: (SAVE.fallos || {})[ppClaveNivel(d)] || 0, mundos: PP_MUNDOS.length }, PP_CFG.saltarJefe);
// «la Pastelería» / «el Jardín» / «los Agujeros Gemelos»: cada frase con su artículo, para que se traduzca entera (`los`: la del plural, región 4)
const ppConArt = (m, la, el, los = el) => tr({ la, los }[PP_MUNDOS[m].art] || el, { mundo: tr(PP_MUNDOS[m].nombre) });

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
  if (PP_CARGA.espera(PP_CARGA.deMundo(r.siguiente), () => ppVentanaAbrirMundo(d), ppAlCamino)) return;   // la miniatura es el fondo del mundo siguiente (js/comun/partida/carga-dibujos.js)
  const sig = r.siguiente, paga = PP_SALTO.paga(SAVE.perlas || 0, r.perlas);
  const t = ppAbre(`<h2>${ppConArt(sig, '¿Abrir la {mundo}?', '¿Abrir el {mundo}?', '¿Abrir los {mundo}?')}</h2>`);
  t.appendChild(ppMiniMundo(sig));
  const espera = ppConArt(d.mundo, 'Te espera en la {mundo}: vuelve cuando quieras.', 'Te espera en el {mundo}: vuelve cuando quieras.', 'Te espera en los {mundo}: vuelve cuando quieras.');
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Pasas al mundo {n} sin ganar a este jefe.', { n: sig + 1 })} ${espera}</p><p class="pp-sub">${tr('Su modo difícil se abre cuando le ganes.')}</p>`);
  if (paga.ok) {
    const b = ppBoton('', 'pp-btn2 pp-verde', () => ppConfirmaPerlas(r.perlas, ppMiniMundo(sig), () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)));   // tarea 438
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
  const e = ppAvanceSaltaJefe(d.mundo);   // lo decide PP_AVANCE (js/comun/partida/avance-juego.js)
  if (!e) { ppAlCamino(); return; }
  if (!ppPerlas(-r.perlas, 'mundo')) { ppFaltanPerlas(r.perlas, () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)); return; }   // no llegaban de verdad (lo pendiente con el servidor): a la tienda, que vuelve aquí
  ppAvanceAplica(e);
  ppGuardaCamino(); play('ppVictoria');
  ppVentanaMundoAbierto(r.siguiente);
}
function ppVentanaMundoAbierto(m) {
  const t = ppAbre(`<h2>${tr('¡Mundo abierto!')}</h2>`);
  t.appendChild(ppMiniMundo(m));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Mundo {n}: {nombre}.', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) })}</p>`);
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { ppMapaVer(m, 0); ppAlCamino(); }));
}

;
// Fans of Pop · EL DIBUJO DEL PERFIL DE JUGADOR (tarea #41, ADR 130): el panel que se ve en «Mi perfil», en el VS de los duelos y en la ficha de un amigo (fondo,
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
  // el acebo del Mundo de Nieve (tarea 857): dos hojas verdes con su punta y tres bayas rojas
  acebo(c, s) {
    c.fillStyle = '#2fa24f'; c.strokeStyle = '#1b6e34'; c.lineWidth = s * 0.05;
    for (const a of [-0.9, 0.9]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.34, -s * 0.12, s * 0.46, -s * 0.34); c.quadraticCurveTo(s * 0.1, -s * 0.38, 0, 0); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#e22d4a';
    for (const [x, y] of [[-s * 0.08, s * 0.04], [s * 0.1, s * 0.02], [0, -s * 0.12]]) { c.beginPath(); c.arc(x, y, s * 0.1, 0, Math.PI * 2); c.fill(); }
  },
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
  if (marco && marco.sellos) ppPfSellos(c, x, y, w, h, grosor);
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
// el marco de la agenda de Lola (tarea 823, opción A «medallas redondas» de Pepins, 11-12-2026): el sello del pasaporte de cada mundo abierto
// (PP_RETOS_DATOS.MUNDOS) en una medalla blanca con el aro de su color, repartidas por todo el borde. Los sellos se piden la primera vez;
// hasta que llegan, la medalla va solo con su aro
const ppPfSellos = (() => {
  const pedidos = new Set();   // cada sello se pide una sola vez
  const pide = k => { if (pedidos.has(k)) return; pedidos.add(k); ppCargaUna(k, ppDibujoRuta(k), () => new Image()); };
  return (c, x, y, w, h, grosor) => {
    const mundos = PP_RETOS_DATOS.MUNDOS.slice(0, PP_MUNDOS.length), r = grosor * 1.3, per = 2 * (w + h);
    mundos.forEach((m, i) => {
      let d = ((i + 0.5) * per) / mundos.length, px, py;
      if (d < w) { px = x + d; py = y; } else if ((d -= w) < h) { px = x + w; py = y + d; } else if ((d -= h) < w) { px = x + w - d; py = y + h; } else { px = x; py = y + h - (d - w); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
      c.lineWidth = Math.max(1.5, grosor * 0.25); c.strokeStyle = m.color; c.stroke();
      if (!ppDibujaEn(c, m.sello, px, py, r * 1.35, true)) pide(m.sello);
    });
  };
})();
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
// `insignia`: la medalla «Fundador» (tarea 415) a la izquierda del nombre; el nombre se corre y se acorta para dejarle sitio
function ppPfPlaca(c, nombre, titulo, cx, y, ancho, tam, insignia = false) {
  c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(cx - ancho / 2, y, ancho, tam * 2.25, 14); c.fill(); c.stroke();
  const m = insignia ? tam * 1.15 : 0;
  let n = String(nombre); c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  while (n.length > 3 && c.measureText(n).width > ancho - 20 - m) n = n.slice(0, -2) + '…';
  const nx = cx + m / 2;
  ppTexto(c, n, nx, y + tam * 0.7, tam, '#2a1a3a', 'center', '#fff');
  if (insignia) ppApoyoPinta(c, 'of-fundador', nx - c.measureText(n).width / 2 - m * 0.55, y + tam * 0.72, m);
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
  peg.forEach((id, k) => ppPfPegatina(c, de('pegatina', id), cx + (k - (peg.length - 1) / 2) * (lado + 4), placaY - lado * 0.56, lado));
  ppPfPlaca(c, nombre, tr(de('titulo', P.titulo).texto || ''), cx, placaY, w - g * 2 - 12, tam, !!P.insignia);
  ppPfMarco(c, de('marco', P.marco), x, y, w, h, r, g);
}
/* ---------- las muestras del catálogo (un lienzo cuadrado por cosa) ---------- */
// dónde va el dibujo de cada entrada en su muestra: [x, y, lado] en partes del lienzo (Lola está en 0.56, 0.54)
const PP_PF_ENTRADA_MUESTRA = Object.freeze({ nube: [0.56, 0.8, 0.62], salto: [0.56, 0.8, 0.42], giro: [0.56, 0.54, 0.8] });
// el panel del perfil de otra persona (un amigo o quien te pide un corazón) en su propio lienzo, animado mientras está en pantalla.
// Lo que llega se limpia contra el catálogo (lo que no existe vuelve a lo de serie); sin perfil, Lola de serie. Solo se anima el último que se abrió.
const PP_PF_LIENZO = { reloj: 0 };
function ppPerfilLienzo(perfil, nombre) {
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1), W = 220, H = 290;
  cv.className = 'pp-pf-panel'; cv.width = W * px; cv.height = H * px; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'), turno = ++PP_PF_LIENZO.reloj;
  const P = perfil ? PP_PERFIL.limpia(perfil, PP_MI.cat, null) : PP_PERFIL.inicial(PP_MI.cat);
  const pinta = t => {
    if (turno !== PP_PF_LIENZO.reloj || !cv.isConnected) return;   // otra ventana: este lienzo ya no se usa
    c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H);
    ppPerfilPanel(c, P, PP_MI.cat, nombre || tr('Alguien'), 13, 13, W - 26, H - 26, t / 1000);
    requestAnimationFrame(pinta);
  };
  requestAnimationFrame(() => requestAnimationFrame(pinta));
  return cv;
}
function ppPfMuestraEntrada(c, d, L) {
  const [x, y, l] = PP_PF_ENTRADA_MUESTRA[d.id] || [0.5, 0.5, 0.5];
  ppDibujaEn(c, d.img, L * x, L * y, L * l, true);
}
// una pegatina centrada en (cx, cy) de `lado`: el dibujo de Yoshi o, si aún no lo tiene (`repuesto`), una por código: la burbuja arcoíris con
// brillitos de la burbuja sorpresa de la raid (PP_RAID_CERCA_TIPOS, tarea 626); o la taza y los churros de las pegatinas del café (tarea 415)
// el repuesto del duende del Mundo de Nieve (tarea 857): cara redonda con el gorro verde y su borla blanca
function ppPfDuende(c, cx, cy, lado) {
  const r = lado * 0.3, y = cy + lado * 0.1;
  c.save(); c.lineJoin = 'round'; c.lineWidth = lado * 0.04; c.strokeStyle = '#1a1030';
  c.fillStyle = '#ffe2c4'; c.beginPath(); c.arc(cx, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#3ba95a'; c.beginPath(); c.moveTo(cx - r * 1.15, y - r * 0.2); c.lineTo(cx, y - r * 2.1); c.lineTo(cx + r * 1.15, y - r * 0.2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, y - r * 2.1, r * 0.28, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#1a1030'; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.4, y + r * 0.05, r * 0.1, 0, Math.PI * 2); c.fill(); }
  c.beginPath(); c.arc(cx, y + r * 0.25, r * 0.28, 0.2, Math.PI - 0.2); c.stroke();
  c.restore();
}
function ppPfPegatina(c, d, cx, cy, lado) {
  if (d && d.repuesto === 'duende' && !ppDibujaEn(c, d.img, cx, cy, lado, true)) { ppPfDuende(c, cx, cy, lado); return; }
  if (d && (d.repuesto === 'taza' || d.repuesto === 'churros')) { ppApoyoPinta(c, d.img, cx, cy, lado); return; }   // la taza y los churros del café (tarea 415): su imagen o, si no, el repuesto (js/comun/dibujo/apoyo-dibujos.js)
  if (!d || ppDibujaEn(c, d.img, cx, cy, lado, true) || d.repuesto !== 'arcoiris') return;
  const T = PP_RAID_CERCA_TIPOS;
  c.save(); c.translate(cx - lado / 2, cy - lado / 2);
  T.pinta(c, lado, T.SORPRESA, (cc, x, y, r) => ppPintaCaraVariada(cc, x, y, r, PP_CARAS.despierta[1], 1, 0, 1), () => {});
  c.restore();
}
const PP_PF_MUESTRAS = {
  personaje: (c, d, L) => ppSlimeRepuestoOImagen(c, d.id, L / 2, L / 2, L * 0.4, 0, 1),
  pegatina: (c, d, L) => { ppPfPegatina(c, d, L / 2, L / 2, L * 0.86); },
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
  if (PP_POPS_JUEGO.activo()) r.appendChild(PP_POPS_VISTA.botonPerfil(() => ppVentanaPerfil()));   // la biblioteca de pops (tarea 708)
  if (!PP_SRV.puedeComprar()) r.insertAdjacentHTML('beforeend', `<p class="pp-pf-nota">${tr('Para comprar hace falta conexión y tu cuenta')}</p>`);
  r.appendChild(ppBoton(tr('CAMBIAR NOMBRE'), 'pp-btn2 pp-pf-mas', ppVentanaNombre));   // js/comun/coleccion/pantalla-nombre.js (tarea 782)
  const b = ppBoton('', 'pp-btn2 pp-oro pp-pf-mas', () => ppTienda(() => ppVentanaPerfil(), 'perlas'));
  b.innerHTML = `${ppIcono('i-perlas', 26, '#ffd1ec')}${tr('MÁS PERLAS')}`;
  r.appendChild(b);
  return r;
}
/* ---------- una cosa del catálogo ---------- */
function ppPfEstado(tipo, id) {
  if (PP_MI.puesto(tipo, id)) return `<b class="pp-pf-puesto">${tr('Puesto')}</b>`;
  if (PP_MI.loTengo(tipo, id)) return `<b class="pp-pf-tuyo">${tr(tipo === 'pegatina' ? 'Añadir' : 'Ponerlo')}</b>`;
  if (PP_MI.dato(tipo, id).evento) return `<b class="pp-pf-tuyo">${tr('Mundo de Nieve')}</b>`;   // premio del evento de Navidad (tarea 857)
  if (PP_MI.dato(tipo, id).agenda) return `<b class="pp-pf-tuyo">${tr('Agenda')}</b>`;   // el cofre de la agenda de Lola (tarea 823)
  if (PP_MI.dato(tipo, id).pasaporte) return `<b class="pp-pf-tuyo">${tr('Pasaporte')}</b>`;   // premio del pasaporte de una región (tarea #152, js/comun/retos/)
  if (PP_MI.dato(tipo, id).logro) return `<b class="pp-pf-tuyo">${tr('Con un logro')}</b>`;   // no se vende (tarea 396)
  if (PP_MI.dato(tipo, id).pref || PP_MI.dato(tipo, id).premio) return `<b class="pp-pf-tuyo">${tr('En la raid')}</b>`;   // tampoco: premio de la raid (tareas 448 y 626)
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
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).evento) { PP_PF.aviso = tr('Es un premio del Mundo de Nieve: llega a su tramo de copos.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).agenda) { PP_PF.aviso = tr('Es el premio de la agenda de Lola: complétala entera.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pasaporte) { PP_PF.aviso = tr('Es el premio del pasaporte: consigue los 10 sellos de su región.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).logro) { PP_PF.aviso = tr('Se consigue con un logro de combo: míralos en el Pase.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pref) { PP_PF.aviso = tr('Es el premio de la raid: haz {n} pops en una semana y es tuyo.', { n: PP_BARRA_REGLAS.cifra((PP_CFG.raid.escalones.find(e => e.marco) || { desde: 0 }).desde) }); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).premio) { PP_PF.aviso = tr('Sale en las burbujas sorpresa de la raid. ¡Muy pocas veces!'); ppVentanaPerfil(); return; }   // tarea 626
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
// ¿se enseña lo que aún es solo de la alfa? En la alfa y en desarrollo (antes PP_PERFIL_PASAPORTE, que se borró con la tarea 624 y dejaba
// la ventana sin lista ni X: tarea 481)
const ppPfVeAlfa = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo);
// los fondos que pinta la ventana: el que llevas puesto en el panel y, en la pestaña Fondo, todos los del catálogo (cada uno con su muestra)
function ppPfFondosPide(tab) {
  return PP_CARGA.deFondos(tab === 'fondo' ? PP_PERFIL.fondosDeCatalogo(PP_MI.cat) : [PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat)]);
}
function ppVentanaPerfil(tab) {
  if (PP_CARGA.espera(ppPfFondosPide(tab || PP_PF.tab), () => ppVentanaPerfil(tab))) return;   // sus fondos, no los de todos los mundos (js/comun/partida/carga-dibujos.js)
  if (tab) { PP_PF.tab = tab; PP_PF.aviso = ''; }
  const antes = ppPfAbierta() && !tab && $pp('.pp-pf-lista') ? $pp('.pp-pf-lista').scrollTop : 0;
  PP_PF.compra = null; PP_MI.pideNombre();
  const t = ppAbre(`<h2>${tr('Mi perfil')}</h2>`, true);
  t.classList.add('pp-perfil', 'pp-pf-grande');   // grande, con su marco (tarea 797): solo la lista; comprar y el nombre siguen pequeñas
  const arriba = ppPfEl('div', 'pp-pf-arriba'); arriba.append(ppPfPanel(), ppPfResumen()); t.appendChild(arriba);
  if (PP_PF.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  const tabs = ppPfEl('div', 'pp-tabs pp-pf-tabs');
  for (const [k, txt] of PP_PF_TABS) {
    const b = ppPfEl('button', 'pp-tab' + (PP_PF.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaPerfil(k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs);
  const lista = ppPfEl('div', 'pp-pf-lista' + (PP_PF.tab === 'frase' || PP_PF.tab === 'titulo' ? ' pp-pf-ancha' : ''));
  // los del álbum, solo si los tienes (tarea #142); los de logro de combo, siempre (tarea 396); los aún solo de la alfa, en la alfa o si ya los tienes (perfil.js visible)
  const sale = d => PP_PERFIL.visible(d, PP_MI.loTengo(PP_PF.tab, d.id), ppPfVeAlfa());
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
// Fans of Pop · CAMBIAR TU NOMBRE desde MI PERFIL (tarea 782; Arkioner, 10-12-2026): el botón CAMBIAR NOMBRE del perfil (js/comun/coleccion/pantalla-perfil.js)
// abre esta ventana. El nombre es el de la cuenta, el mismo en todos los juegos y en la web (servidor/36-perfil.sql); se cambia gratis una vez cada 7 días
// (servidor/299): si aún no toca, el servidor dice desde qué día y aquí se enseña. Las reglas, sus avisos y el caso de uso son de core
// (core/js/cuenta/dominio/nombre.js, CUENTA_NOMBRE, y cuenta/aplicacion/nombre-casos.js, CUENTA_NOMBRE_CASOS; tarea 787); el nombre ya cambiado
// se le pasa a PP_MI (js/comun/coleccion/perfil-juego.js) para el panel y el VS.
// · ppNombreCambia(escrito): el caso de uso de core y, si dice que sí, apuntarlo en el perfil; { ok: true, nombre } o { ok: false, motivo, desde }.
// · Un invitado no tiene nombre de cuenta: se le explica y se le lleva a crearla (window.pedirCuenta); al volver se abre otra vez esta ventana.
// Tests en tests/pop/comun/coleccion/pantalla-nombre.test.mjs.
'use strict';
const ppNombreEsInvitado = () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && !!CUENTA.invitado;
const ppNombreAviso = r => tr(CUENTA_NOMBRE.aviso(r.motivo), { f: CUENTA_NOMBRE.cuando(r.desde, typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es') });
async function ppNombreCambia(escrito) {
  const r = await CUENTA_NOMBRE_CASOS.sesion.cambiar(escrito);
  if (r.ok) PP_MI.apuntaNombre(r.nombre);
  return r;
}
let ppNombreOcupado = false;
async function ppNombreGuarda(campo, aviso, boton) {
  if (ppNombreOcupado) return;
  ppNombreOcupado = true; boton.disabled = true; aviso.classList.remove('malo'); aviso.textContent = tr('Comprobando…');
  try {
    const r = await ppNombreCambia(campo.value);
    if (!r.ok) { play('deny'); aviso.textContent = ppNombreAviso(r); aviso.classList.add('malo'); return; }
    play('ppPremio'); ppFlota(tr('Ahora te llamas {n}', { n: r.nombre }), 270, 300, '#4fc964');
    if (campo.isConnected) ppVentanaPerfil();   // si mientras contestaba el servidor ya se fue de esta ventana, no se le lleva al perfil
  } finally { ppNombreOcupado = false; boton.disabled = false; }
}
// un invitado: explicación y el camino a crear la cuenta
function ppNombreInvitado(t) {
  const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = tr(CUENTA_NOMBRE.AVISOS.sin_cuenta); t.appendChild(p);
  t.appendChild(ppBoton(tr('CREAR CUENTA'), 'pp-btn', () => { ppCierra(); if (typeof window.pedirCuenta === 'function') window.pedirCuenta(CUENTA_NOMBRE.AVISOS.sin_cuenta, 'pop-nombre'); }));
}
function ppVentanaNombre() {
  const t = ppAbre(`<h2>${tr('Tu nombre')}</h2>`);
  t.classList.add('pp-perfil');
  ppBotonVolver(t, () => ppVentanaPerfil(), { tema: 'perfil' });
  if (ppNombreEsInvitado()) { ppNombreInvitado(t); return t; }
  const sub = document.createElement('p'); sub.className = 'pp-sub';
  sub.textContent = tr('Así te verán en los duelos, el ranking y tus amigos, en todos los juegos. Puedes cambiarlo gratis una vez cada {n} días.', { n: CUENTA_NOMBRE.DIAS });
  const campo = document.createElement('input');
  campo.className = 'pp-entrada pp-entrada-nombre'; campo.maxLength = CUENTA_NOMBRE.MAX; campo.value = PP_MI.nombreCuenta();
  campo.autocomplete = 'nickname'; campo.spellcheck = false; campo.setAttribute('aria-label', tr('Tu nombre'));
  const aviso = document.createElement('p'); aviso.className = 'pp-pf-nombre-aviso'; aviso.setAttribute('role', 'status');
  const boton = ppBoton(tr('GUARDAR'), 'pp-btn', () => ppNombreGuarda(campo, aviso, boton));
  campo.oninput = () => { if (aviso.classList.contains('malo')) { aviso.textContent = ''; aviso.classList.remove('malo'); } };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } };
  t.append(sub, campo, aviso, boton);
  return t;
}
// un invitado que crea la cuenta desde aquí vuelve a esta ventana
// (solo si sigue en la portada o el camino y sin otra ventana abierta, como la invitación de amigos; mientras, se pide el nombre de la cuenta nueva para el campo)
hook('cuenta-vuelta', d => {
  if (d !== 'pop-nombre') return;
  PP_MI.pideNombre();
  setTimeout(() => { if ((PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa') && $pp('#pp-modal').hidden) ppVentanaNombre(); }, 1500);
});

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
  muneco: 'nieve',   // el del Mundo de Nieve (tarea 857, companeros-evento.js)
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
    nieve: '<path d="M30 44 L70 44 L66 24 L34 24Z" fill="#3a3a52" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><rect x="28" y="41" width="44" height="7" rx="3" fill="#d83a4a" stroke="#4a2c2a" stroke-width="2.5"/>'
      + '<path d="M47 67 L53 67 L50 72Z" fill="#ff8a2a" stroke="#4a2c2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 86 Q50 98 78 86 L78 94 Q50 106 22 94Z" fill="#d83a4a" stroke="#4a2c2a" stroke-width="2.5" stroke-linejoin="round"/>',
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
// la miniatura con sus lienzos ya pintados cambiados por imágenes fijas: el móvil pone cada lienzo en una capa aparte y, con las 80 cartas del
// álbum, al hacer scroll no llegaba a pintar las cintas ni las estrellas de algunas (tarea 833). Si el navegador no deja leer el lienzo
// (un dibujo de otro origen), se queda el lienzo: se ve igual, solo pesa más
function ppCompFijo(caja) {
  for (const cv of caja.querySelectorAll('canvas')) {
    let src;
    try { src = cv.toDataURL(); } catch (e) { if (e && e.name === 'SecurityError') continue; throw e; }
    const im = document.createElement('img');
    im.src = src; im.alt = ''; im.draggable = false; im.style.cssText = cv.style.cssText;
    cv.replaceWith(im);
  }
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
// el candado de una casilla cerrada: el kawaii de todo Pop (img-liso/candado.svg; reporte 116, tarea 632)
const PP_COMP_CANDADO = () => `<img src="${ppDibujoRuta('candado', '.svg')}" width="30" height="30" alt="">`;

;
// Fans of Pop · PANTALLA DE REGIONES: el selector de mundos (tarea #152, nodo A8; opción A del boceto aprobado por Pepins, 02-12-2026).
// Una ventana con la fila de pestañas de las 10 regiones (y la 101 «Próximamente»), deslizable, y debajo los 10 mundos de la región
// que miras: tocar uno abierto te lleva a su camino; uno cerrado o de una región sin datos se explica. Se abre desde el botón de
// cuadrícula del camino (js/comun/camino/mapa.js) para todos desde el 05-12-2026 (tarea 624).
// Las reglas (qué pestaña, qué mundo está abierto) son de js/comun/mundos/regiones/selector.js; aquí solo se pinta y se pregunta.
'use strict';
const PP_REG = { vista: 1, aviso: '' };
// las estrellas ganadas en un mundo: la suma de las de sus niveles en los tres modos (como el contador del camino, PP_P.estrellas)
function ppRegEstrellasMundo(m) {
  const ini = ppInicioMundo(m);
  let s = 0;
  for (const dif of [0, 1, 2]) { const est = ppEstDe(dif); for (let k = 0; k < PP_MUNDOS[m].niveles; k++) s += est[ini + k] || 0; }
  return s;
}
// la burbuja de Pop de un mundo, con su estilo si lo tiene (macaron, helado…) y de su color: `estado` 'arriba' (la de las casillas) o 'abajo' (explotada). Ruta completa por la variable CSS
// La ruta de un dibujo de img-liso/ para una variable CSS: completa y con su huella (ppRuta, ADR 276); el navegador lo baja solo si aún no está
const ppRegUrl = k => `url(${new URL(ppDibujoRuta(k), document.baseURI).href})`;
const ppRegBurbuja = (estilo, color, estado) => ppRegUrl(ppSpriteDeEstilo(estilo, color, estado));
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
  if (fondo) { b.classList.add('pp-con-fondo'); b.style.setProperty('--fondo', ppRegUrl(fondo)); }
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
// los grupos de carga de los fondos que enseña la región que se mira (sus mundos con datos; la 101, ninguno)
function ppRegFondos() {
  const xs = PP_SELECTOR.mundos(PP_REGIONES, PP_REG.vista, ppMundoActual(), () => 0);
  return PP_CARGA.deFondos(xs.filter(x => x.estado !== 'proximamente').map(x => PP_MUNDOS[x.m].fondo));
}
// abre la ventana; `sigue` = redibujar la que ya está (al cambiar de pestaña), si no, empieza en la región de tu mundo.
// Antes, los fondos de sus mundos: si aún bajan en la segunda tanda, el aviso corto y se abre al llegar (nunca una tarjeta vacía; tarea 687)
function ppVentanaRegiones(sigue) {
  if (!sigue) { PP_REG.vista = PP_SELECTOR.regionInicial(PP_REGIONES, ppMundoActual()); PP_REG.aviso = ''; }
  if (PP_CARGA.espera(ppRegFondos(), () => ppVentanaRegiones(true))) return;
  const t = ppAbre(`<h2>${tr('Mundos')}</h2>`, true);
  t.classList.add('pp-regiones');
  ppRegPestanas(t); ppRegCabeza(t);
  if (PP_REG.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_REG.aviso)));
  ppRegMundos(t);
  if (PP_RETOS_DATOS.PREMIOS[PP_REG.vista] && PP_REGIONES[PP_REG.vista - 1].mundos.length) t.appendChild(ppBoton(tr('PASAPORTE'), 'pp-btn', () => ppVentanaPasaporte(PP_REG.vista)));   // el pasaporte de la región (js/comun/retos/retos-vista.js)
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });   // la franja con su toldo, como la Tienda y la Feria (js/comun/pantallas/cabecera-temas.js)
  const on = t.querySelector('.pp-reg-tab.pp-on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });   // la pestaña a la vista, aunque sea la 8
}

;
// Fans of Pop · LOS RETOS Y EL PASAPORTE EN PANTALLA (adaptador; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026:
// https://claude.ai/artifact/Pe5eo8fskEw6dm1b3evomZ). En el camino, bajo el nombre del mundo, el aviso «Retos 1/3» con 3 bolitas (canvas);
// al tocarlo, la ventana de los 3 retos con su barra y el hueco del sello; desde ella y desde «Mundos», el pasaporte: una página por región
// con un sello por mundo (el dibujo de su mundo que Yoshi ya hizo, en un aro de su color). Lola lo explica la primera vez (PP_TUTO, lola.js).
// Lo que cuenta y paga, en js/comun/retos/retos-juego.js; estilos en css/retos.css.
'use strict';
const PP_RETOS_VISTA = { region: 1 };
// cuántos retos lleva cumplidos el mundo m
const ppRetosCumplidos = m => { const D = ppRetosDe(m), p = ppRetosAvance(m); return D ? D.retos.filter((r, k) => PP_RETOS_R.hecho(r, p[k])).length : 0; };
/* ---------- en el camino (js/comun/camino/mapa.js) ---------- */
// el aviso bajo el nombre del mundo, centrado en (270, y); se toca para abrir la ventana de retos
function ppRetosChipMapa(c, m, y) {
  if (!ppRetosDe(m)) return;
  const n = ppRetosCumplidos(m), sello = !!ppRetosSave().sellos[m], w = 190, h = 44, x0 = 270 - w / 2;
  c.save();
  c.fillStyle = sello ? '#e9fbf3' : '#fff'; c.strokeStyle = sello ? '#22b487' : '#ffc22e'; c.lineWidth = 4;
  c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
  for (let k = 0; k < 3; k++) {
    c.beginPath(); c.arc(x0 + 26 + k * 24, y, 9, 0, Math.PI * 2);
    c.fillStyle = k < n ? '#ffc22e' : '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e0a400'; c.stroke();
  }
  ppTexto(c, sello ? tr('¡Sello!') : tr('Retos {n}/3', { n }), x0 + 132, y + 1, 24, sello ? '#1a8a63' : '#7a4a00', 'center', '#fff');
  c.restore();
  PP_BOTONES_MAPA.push({ caja: [x0, y - h / 2 - 6, w, h + 12], f: () => ppVentanaRetos(m) });
}
// al llegar al camino (js/comun/pase/pase.js): un sello recién ganado se estampa en el pasaporte; si no, Lola presenta los retos la primera vez
function ppRetosAlLlegar() {
  const S = ppRetosSave();
  if (S.nuevo !== null && S.nuevo !== undefined && ppRetosDe(S.nuevo)) { const m = S.nuevo; S.nuevo = null; ppGuarda(); ppVentanaPasaporte(ppNumeroDeRegion(m), m); return true; }
  if (ppRetosDe(PP_MAPA.m === null ? ppMundoActual() : PP_MAPA.m)) ppTutorial('retosMapa');
  return false;
}
/* ---------- la ventana de retos ---------- */
function ppRetoFila(r, p) {
  const b = PP_RETOS_R.barra(r, p), ok = PP_RETOS_R.hecho(r, p), pct = Math.round((b.v / b.meta) * 100);
  return `<div class="pp-reto${ok ? ' pp-hecho' : ''}"><div class="pp-reto-txt">${ppEsc(ppRetoTexto(r))}</div>
    <div class="pp-reto-barra"><i style="width:${pct}%"></i></div>
    <div class="pp-reto-pie"><span>${ok ? ppEsc(tr('¡Hecho!')) : `${b.v} / ${b.meta}`}</span><span>${ppIcono('i-moneda', 22)} +${PP_RETOS_DATOS.PAGA.reto.monedas}</span></div></div>`;
}
function ppVentanaRetos(m) {
  const D = ppRetosDe(m); if (!D) return;
  const p = ppRetosAvance(m), sello = !!ppRetosSave().sellos[m];
  const t = ppAbre(`<h2>${tr('Retos del mundo')}</h2>
    <p class="pp-reto-mundo">${ppEsc(tr('Mundo {n} · {nombre}', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) }))}</p>
    <div class="pp-retos">${D.retos.map((r, k) => ppRetoFila(r, p[k])).join('')}</div>
    <div class="pp-reto-hueco${sello ? ' pp-hecho' : ''}"><img src="${ppRetosImg(D.sello)}" alt=""><span>${ppEsc(sello ? tr('¡Ya tienes el sello de este mundo!') : tr('Cumple los 3 y te pongo el sello en el pasaporte.'))}</span></div>`);
  t.classList.add('pp-retos-ventana');
  t.appendChild(ppBoton(tr('PASAPORTE'), 'pp-btn', () => ppVentanaPasaporte(ppNumeroDeRegion(m))));
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  // en el Mundo Píxel y en el Espacio Profundo, la segunda vez Lola explica su reto nuevo (la primera, los retos en general)
  const nuevo = SAVE.tuto.retos && D.retos.map(r => PP_RETOS_TUTO_NUEVO[r.tipo]).find(Boolean);
  ppTutorial(nuevo || 'retos');
}
// la explicación de Lola de cada tipo de reto nuevo de una región (PP_TUTO, js/comun/pantallas/lola.js)
const PP_RETOS_TUTO_NUEVO = Object.freeze({ tunel: 'retosTunel', agujero: 'retosAgujero' });
/* ---------- el pasaporte ---------- */
function ppPasaporteSello(m, nuevo) {
  const D = ppRetosDe(m), si = !!ppRetosSave().sellos[m];
  if (!si) return `<div class="pp-sello"><span class="pp-sello-aro"></span><b class="pp-sello-n">${m + 1}</b></div>`;
  return `<div class="pp-sello pp-si${m === nuevo ? ' pp-estampa' : ''}" style="--c:${D.color};--r:${(m % 4) * 3 - 5}deg"><span class="pp-sello-aro"></span><img src="${ppRetosImg(D.sello)}" alt=""><b class="pp-sello-n">${m + 1}</b></div>`;
}
function ppPasaportePestanas(t, n) {
  const fila = document.createElement('div'); fila.className = 'pp-pasa-tabs';
  for (const r of PP_REGIONES) {
    if (!r.mundos.length || !PP_RETOS_DATOS.PREMIOS[r.n]) continue;
    const b = ppBoton(String(r.n), 'pp-pasa-tab' + (r.n === n ? ' pp-on' : ''), () => ppVentanaPasaporte(r.n));
    b.setAttribute('aria-label', tr('Región {n} · {nombre}', { n: r.n, nombre: tr(r.nombre) }));
    fila.appendChild(b);
  }
  if (fila.children.length > 1) t.appendChild(fila);
}
// la página de la región n; `nuevo`: el mundo cuyo sello se acaba de ganar (se estampa con su animación)
function ppVentanaPasaporte(n, nuevo = null) {
  PP_RETOS_VISTA.region = n;
  const R = PP_REGIONES[n - 1], P = ppRetosPasaporte(n), premio = PP_RETOS_DATOS.PREMIOS[n];
  const t = ppAbre(`<h2>${tr('Pasaporte')}</h2>`, true);
  t.classList.add('pp-pasaporte');
  ppPasaportePestanas(t, n);
  t.insertAdjacentHTML('beforeend', `<div class="pp-pasa-libro"><p class="pp-pasa-reg">${ppEsc(tr('Región {n} · {nombre}', { n, nombre: tr(R.nombre) }))} · ${ppEsc(tr('{a} de {b} sellos', { a: P.llevas, b: P.total }))}</p>
    <div class="pp-pasa-sellos">${ppRetosMundosRegion(n).map(m => ppPasaporteSello(m, nuevo)).join('')}</div>
    <div class="pp-pasa-premio${P.completo ? ' pp-hecho' : ''}"><img src="${ppRetosImg(ppRetosFondoPremio(premio, n))}" alt=""><span>${ppEsc(P.completo ? tr('¡Pasaporte completo! Ya tienes su marco y su postal en el perfil.') : tr('Con los 10 sellos: su postal y su marco para el perfil. No se venden.'))}</span></div></div>`);
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  if (nuevo !== null) { play('ppPremio'); ppLolaDiceSello(); } else ppTutorial('pasaporte');
}
// el fondo del premio de la región n, del catálogo del perfil; si aún no está en él (el Mundo Píxel, hasta que el servidor lo conozca), el
// fondo de su último mundo, como la postal del Valle
function ppRetosFondoPremio(premio, n) {
  const d = PP_PERFIL_CAT.fondo.find(x => x.id === premio.fondo), M = PP_REGIONES[n - 1].mundos;
  return d ? d.img : (M.length && M[M.length - 1].fondo) || PP_PERFIL_CAT.fondo[0].img;
}
// Lola celebra el sello nuevo: la primera vez explica el pasaporte; después, una frase corta (sin consejos apagados, nada)
function ppLolaDiceSello() { if (!SAVE.tuto.pasaporte) ppTutorial('pasaporte'); else if (!SAVE.sinConsejos) ppLolaDice(tr('¡Sello nuevo! Te lo has ganado tú.')); }

;
// Fans of Pop · LA AGENDA DE LOLA, sus capítulos y páginas (solo datos; tarea 588, estilo «diario de tela» elegido por Pepins el 05-12-2026).
// Cada página es un consejo de Lola: `k` es su clave en PP_TUTO (js/comun/pantallas/lola.js) y la frase que se lee es la de allí, así que
// no se escribe dos veces. `tambien`: otras claves que cuentan como la misma página (la frase corta del combo y la larga, por ejemplo).
// `titulo` va en español y pasa por tr() al pintarse (su inglés, idioma/en-agenda.js). `icono`: un dibujo de img-liso/. `color`: la pestaña.
// Qué está destapado y qué es nuevo lo decide js/comun/agenda/agenda-reglas.js.
'use strict';
const PP_AGENDA_DATOS = (() => {
  const f = Object.freeze;
  const p = (k, titulo, icono, tambien = []) => f({ k, titulo, icono, tambien: f(tambien) });
  const cap = (id, titulo, icono, color, paginas, solo = null) => f({ id, titulo, icono, color, paginas: f(paginas), solo });   // solo: el interruptor sin el que el capítulo no sale ('bote', 'espacio'; agenda-juego.js)
  return f([
    cap('jugar', 'Cómo se juega', 'pg-corazon', '#ffe36e', [
      p('w1n1', 'Hacer pop', 'i-mano'), p('w1n2', 'Caen las de al lado', 'i-burbujas'), p('w1n3', 'Tus toques', 'i-toques3'),
      p('combos', 'Combos', 'i-estrella', ['combo']), p('ayudas', 'Ayudas', 'i-martillo'), p('monedas', 'Monedas', 'i-moneda'),
      p('racha', 'Racha', 'i-racha'), p('dificil', 'Niveles difíciles', 'i-bomba'), p('jefe', 'Nivel jefe', 'sl-ceo'),
      p('cositas', 'Cositas que hacen pop', 'i-moneda'), p('zoom', 'Tableros grandes: zoom', 'i-mano'),
    ]),
    cap('burbujas', 'Burbujas raras', 'i-cereza', '#ff9cc8', [
      p('w2n1', 'La nata', 'f-cupcake'), p('w3n1', 'La helada', 'i-copo'), p('w4n1', 'La concha', 'i-concha'),
      p('w5n1', 'La cereza', 'i-cereza'), p('w6n1', 'Todo mezclado', 'i-burbujas'), p('w7n1', 'El cohete', 'i-cohete'),
      p('w8n1', 'La burbujeante', 'f-gota'), p('w9n1', 'El pétalo', 'i-petalo'), p('w10n1', 'El Espacio', 'sl-ceoespacial'),
    ]),
    // el Valle Arcoíris (región 2): las aspas que solo enseña su práctica guiada (tarea 902; las aspas y el aspa grande van en el Mundo Píxel, donde las dice Lola)
    cap('valle', 'Valle Arcoíris', 'sl-ceoarcoiris', '#d9b8ff', [
      p('w13n1', 'El aspa de hielo', 'i-copo'), p('w15n1', 'El aspa larga', 'i-estrella'), p('w16n1', 'El camaleón', 'pg-arcoiris'),
    ]),
    // el Mundo Píxel (región 3, tarea 614; abierto a todos con la tarea 621)
    cap('pixel', 'Mundo Píxel', 'i-moneda', '#9fe8b0', [
      p('w21n1', 'El túnel', 'i-burbujas'), p('w22n1', 'Todas las filas', 'i-burbujas'), p('w23n1', 'Arriba y abajo', 'i-petalo'),
      p('w24n1', 'Sin bordes', 'i-estrella'), p('w25n1', 'La moneda píxel', 'i-moneda'), p('w26n1', 'El tesoro escondido', 'i-cofre'),
      p('w27n1', 'El aspa con túnel', 'i-estrella'), p('w28n1', 'Viejos amigos', 'i-cohete'), p('w29n1', 'Todo a la vez', 'i-burbujas'),
      p('w30n1', 'El rey píxel', 'sl-ceo'),
      p('pixelTubo', 'Las tuberías', 'i-burbujas'), p('retosTunel', 'Retos del túnel', 'i-estrella'),
      p('caminoPixel', 'Secretos del camino', 'i-burbujas'), p('caminoMoneda', 'La moneda escondida', 'i-moneda'),
      p('caminoComp', 'Tu compañero te espera', 'sl-minerito'), p('monedasPixel', 'Las 10 monedas', 'i-moneda'),
      // los escondidos de Duelos y Pesadilla (tarea 723)
      p('r3_teletransporte', 'Teletransporte', 'sl-telescopito'), p('r3_lag', 'Lag', 'sl-lagui'), p('r3_encoger', 'Encoger', 'sl-encogidin'),
      p('r3_doblefila', 'Doble fila', 'sl-chipito'), p('r3_pausa', 'Pausa', 'sl-consolita'), p('r3_fotosol', 'Foto de la solución', 'sl-camaritaojo'),
      p('r3_arranque', 'Arranque', 'sl-teletorrecita'), p('r3_guardar', 'Guardar partida', 'sl-cartuchito'), p('r3_filasverdes', 'Filas en verde', 'sl-torrecitargb'),
      p('r3_calorfrio', 'Caliente o frío', 'sl-cargandito'),
      // las piezas de los compañeros antes de su mundo (tarea 730)
      p('pocas_aspa', 'Las aspas', 'i-estrella'), p('pocas_petalo', 'Vuelven los pétalos', 'i-petalo'), p('pocas_cohete', 'Vuelven los cohetes', 'i-cohete'),
      p('pocas_aspaGrande', 'El aspa grande', 'i-estrella'),
    ]),
    // el Espacio Profundo (región 4, tarea 745): solo en pruebas (ppEsPruebas) hasta que la región se abra a todos (tarea 755)
    cap('espacio', 'Espacio Profundo', 'i-planeta', '#ffcf8a', [
      p('w31n1', 'El planeta', 'i-planeta'), p('w32n1', 'Más anillos', 'i-planeta'), p('w33n1', 'Tres golpes', 'i-burbujas'),
      p('w34n1', 'Agujeros gemelos', 'i-agujero-rosa'), p('w35n1', 'Hielo espacial', 'i-copo'), p('w36n1', 'Gominolas duras', 'i-burbujas'),
      p('w37n1', 'Por dónde sale', 'i-agujero-menta'), p('w38n1', 'Todo mezclado', 'i-cohete'), p('w39n1', 'Planetas primero', 'i-planeta'),
      p('w40n1', 'El CEO del espacio', 'sl-ceo'),
      p('r4_planeta', 'Compañeros de planetas', 'sl-nebulin'), p('r4_agujero', 'Compañeros de agujeros', 'sl-cadete'),
      p('retosAgujero', 'Retos del agujero', 'i-agujero-rosa'),
      p('mania_planeta', 'Manía: el planeta', 'i-planeta'), p('mania_gemelas', 'Manía: las gemelas', 'i-agujero-menta'), p('mania_planetagemelas', 'Manía: planeta y gemelas', 'sl-ceo'),
    ], 'espacio'),
    cap('companeros', 'Compañeros', 'pg-gatito', '#8eeee4', [
      p('amigo', 'Tu amigo', 'sl-osito'), p('saltosGrande', 'Tableros grandes', 'sl-bunny'), p('arcoiris', 'La burbuja arcoíris', 'pg-arcoiris'), p('escondidos', 'Compañeros escondidos', 'sl-bunny'),
      p('equipoToca', 'Tu equipo', 'bi-companeros'), p('equipoLleno', 'Equipo lleno', 'sl-panda'), p('companeroAnima', 'Tu compañero te da pistas', 'sl-becario'),
    ]),
    cap('jefes', 'Jefes y manías', 'sl-ceo', '#a6d0ff', [
      p('nimNivel', 'Duelo por turnos', 'bi-duelo', ['duelo']), p('trucoNim', 'Un truco para el duelo', 'i-pista'),
      p('ayudasDuelo', 'Ayudas del duelo', 'i-deshacer'), p('dueloTramo', 'El jefe que desliza', 'sl-ceo-pelea'),
      p('dueloCruz', 'El jefe final', 'sl-ceo-sinchaqueta'), p('dueloBarra', 'La barra de estrellas', 'i-estrella'),
      p('diagonal', 'En diagonal', 'sl-ceoarcoiris'),
      p('mania_tope3', 'Manía: como mucho 3', 'jefe-maletin'), p('mania_minimo2', 'Manía: 2 o más', 'jefe-factura'),
      p('mania_candado', 'Manía: la línea prohibida', 'jefe-maletin'), p('mania_dorada', 'Manía: la dorada', 'jefe-factura'),
      p('mania_dosfilas', 'Manía: dos líneas', 'jefe-maletin'), p('mania_duras', 'Manía: nata dura', 'jefe-factura'),
      p('mania_rebrote', 'Manía: la que brota', 'jefe-maletin'), p('mania_alreves', 'Manía: al revés', 'jefe-factura'),
    ]),
    cap('modos', 'Modos de juego', 'i-feria', '#ffc48a', [
      p('modoDificil', 'Modo difícil', 'i-superbomba'), p('modoPesadilla', 'Pesadilla', 'sl-zombifresa'),
      p('despedidos', 'Solo en pesadilla', 'pg-llanto'),
      p('pes_aspa', 'Pesadilla: aspa', 'i-estrella'), p('pes_grande', 'Pesadilla: aspa grande', 'i-estrella'), p('pes_larga', 'Pesadilla: aspa larga', 'i-estrella'),
      p('pes_damero', 'Pesadilla: damero', 'i-burbujas'), p('pes_ocho', 'Pesadilla: aspa y cruz', 'i-estrella'), p('memoria', 'Memoria', 'sl-relojeterno'),
      p('memoriaDificil', 'Memoria difícil', 'sl-hada'), p('raid', 'La raid', 'sl-ceo-ko'), p('raidCerca', 'Toques de la raid', 'i-mano'),
      p('raidSinToques', 'Sin toques en la raid', 'pg-susto'), p('raidJefe', 'El jefe de la raid', 'sl-ceo-pelea'),
      p('raidDeposito', 'Los 100 toques de la raid', 'i-mano'), p('raidCaramelo', 'Burbuja de caramelo', 'f-caramelo'), p('raidPinchos', 'Burbuja de pinchos', 'sl-erizo'),
      p('raidCristal', 'Burbuja de cristal', 'f-cristal'), p('raidSorpresa', 'Burbuja sorpresa', 'i-regalo'),
      p('raidHielo', 'Burbuja de hielo', 'i-copo'), p('raidBurbujeante', 'Perlas del mar', 'i-burbujas'), p('raidPetalo', 'Pétalo de la raid', 'i-petalo'),
      p('raidMolinillo', 'Molinillo', 'i-estrella'), p('raidCohete', 'Cohete de la raid', 'i-cohete'), p('raidConcha', 'Concha con perlita', 'i-concha'),
      p('carrera', 'La carrera de globos', 'fe-globo-rosa'),
    ]),
    cap('retos', 'Retos y pasaporte', 'i-estrella', '#b9f5a0', [
      p('retosMapa', 'Retos del mundo', 'i-estrella'), p('retos', 'Premios de los retos', 'i-cofre'), p('pasaporte', 'El pasaporte', 'postal-dulce-hogar'),
    ]),
    cap('amigos', 'Amigos', 'i-vida', '#ffd36e', [
      p('bote', 'El bote de corazones', 'i-vida'), p('invitar', 'Invitar amigos', 'i-regalo'),
    ], 'bote'),
    cap('tienda', 'Tienda y regalos', 'i-regalo', '#ffb3da', [
      p('regaloSeguidos', 'Regalo diario', 'i-regalo', ['regalo']), p('sinCorazones', 'Corazones', 'i-vida'), p('llenarDia', 'Llenar con monedas', 'i-vida'), p('pase', 'El pase', 'i-pase'),
      p('hucha', 'La hucha', 'i-hucha'), p('tienda', 'Las perlas', 'i-perlas'),
    ]),
    // la biblioteca de pops (tarea 708, js/comun/pops/): solo en pruebas mientras se termina
    cap('pops', 'Tus pops', 'i-burbujas', '#ffd1a8', [
      p('popNuevo', 'Un pop por mundo', 'i-burbujas'), p('popsBiblioteca', 'Estrellas de maestría', 'i-estrella'),
    ], 'pops'),
  ]);
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_DATOS;

;
// Fans of Pop · LA AGENDA DE LOLA, las pistas de las páginas tapadas (solo datos; tarea 652, idea de Pepins del 06-12-2026): en una página
// que aún no has descubierto, Lola te dice cómo conseguirla. La clave es la de la página (agenda-datos.js) y el texto va en español: pasa por
// tr() al pintarse (su inglés, idioma/en-agenda-pistas.js). Frases cortas y fáciles, como habla Lola. Dónde sale cada consejo: ppTutorial().
'use strict';
const PP_AGENDA_PISTAS = Object.freeze({
  // Cómo se juega
  w1n1: 'Juega el nivel 1 del Jardín.',
  w1n2: 'Juega el nivel 2 del Jardín.',
  w1n3: 'Juega el nivel 3 del Jardín.',
  combos: 'Haz pop en muchas de un toque, varias veces seguidas.',
  ayudas: 'Llega al nivel 4 y mira abajo.',
  monedas: 'Gana un nivel nuevo y juega otro.',
  racha: 'Gana un nivel que aún no hayas pasado.',
  dificil: 'Cada 5 niveles hay uno más duro. ¡Llega a uno!',
  jefe: 'Llega al último nivel de un mundo.',
  // Burbujas raras: el nivel 1 de cada mundo
  w2n1: 'Llega a la Pastelería.',
  w3n1: 'Llega a la Heladería.',
  w4n1: 'Llega a la Playa.',
  w5n1: 'Llega a la Feria.',
  w6n1: 'Llega al Reino de las nubes.',
  w7n1: 'Llega al Bosque de hadas.',
  w8n1: 'Llega al Fondo del mar.',
  w9n1: 'Llega al Jardín de cerezos.',
  w10n1: 'Llega al Espacio.',
  // la regla de la Pesadilla del Valle (tarea 574)
  pes_aspa: 'Juega la Pesadilla del mundo 11.', pes_grande: 'Juega la Pesadilla del mundo 14.', pes_larga: 'Juega la Pesadilla del mundo 15.',
  pes_damero: 'Juega la Pesadilla del mundo 16.', pes_ocho: 'Juega la Pesadilla del mundo 17.',
  // Mundo Píxel
  w21n1: 'Llega a la Cueva de Cristales.',
  pixelTubo: 'Juega un nivel del Mundo Píxel.', retosTunel: 'Mira los retos de un mundo píxel.',
  caminoPixel: 'Abre el camino de un mundo píxel.', caminoMoneda: 'Busca en el camino de un mundo píxel.', caminoComp: 'Sube por el camino de un mundo píxel.', monedasPixel: 'Busca las 10 monedas escondidas del Mundo Píxel.', cositas: 'Juega un nivel.', companeroAnima: 'Rescata al compañero de un mundo.',
  w22n1: 'Llega a la Selva de los Tucanes.',
  w23n1: 'Llega al Oasis del Desierto.',
  w24n1: 'Llega al Volcán de Gominola.',
  w25n1: 'Llega a la Montaña de la Aurora.',
  w26n1: 'Llega a la Isla del Tesoro.',
  w27n1: 'Llega a la Fábrica de Juguetes.',
  w13n1: 'Llega al Lago de los Nenúfares.', w15n1: 'Llega al Campo de Girasoles.', w16n1: 'Llega a la Colmena Dorada.',   // el Valle Arcoíris (tarea 902)
  w28n1: 'Llega a la Biblioteca Mágica.',
  w29n1: 'Llega al Salón Recreativo.',
  w30n1: 'Llega al Castillo Píxel.',
  // Espacio Profundo
  w31n1: 'Llega a la Nebulosa de Algodón.',
  w32n1: 'Llega al Planeta de los Anillos.',
  w33n1: 'Llega a la Lluvia de Meteoritos.',
  w34n1: 'Llega a la Estación Orbital.',
  w35n1: 'Llega al Cometa Helado.',
  w36n1: 'Llega a los Asteroides de Gominola.',
  w37n1: 'Llega a los Agujeros Gemelos.',
  w38n1: 'Llega a la Galaxia de Piruleta.',
  w39n1: 'Llega al Jardín de Estrellas.',
  w40n1: 'Llega al Portal de las Constelaciones.',
  // los compañeros de rescate del espacio (tarea 747)
  r4_planeta: 'Rescata a Nebulín en la Nebulosa de Algodón.', r4_agujero: 'Rescata al Cadete en la Estación Orbital.',
  retosAgujero: 'Mira los retos de un mundo con agujeros.',
  mania_planeta: 'Pelea con el jefe del Planeta de los Anillos.', mania_gemelas: 'Pelea con el jefe de la Estación Orbital.', mania_planetagemelas: 'Pelea con el CEO del Portal de las Constelaciones.',
  // las piezas de los compañeros antes de su mundo (tarea 730)
  pocas_aspa: 'Llega a la Selva de los Tucanes.', pocas_petalo: 'Llega al Oasis del Desierto.', pocas_cohete: 'Llega al Volcán de Gominola.',
  pocas_aspaGrande: 'Llega a la Fábrica de Juguetes.',
  // los escondidos de Duelos y Pesadilla del Mundo Píxel (tarea 723)
  r3_teletransporte: 'Burbuja arcoíris de día en la Cueva de Cristales.',
  r3_lag: 'Burbuja arcoíris de día en el Oasis del Desierto.',
  r3_encoger: 'Burbuja arcoíris de día en la Montaña de la Aurora.',
  r3_doblefila: 'Burbuja arcoíris de día en la Fábrica de Juguetes.',
  r3_pausa: 'Burbuja arcoíris de día en el Salón Recreativo.',
  r3_fotosol: 'Burbuja arcoíris de noche en la Selva de los Tucanes.',
  r3_arranque: 'Burbuja arcoíris de noche en el Volcán de Gominola.',
  r3_guardar: 'Burbuja arcoíris de noche en la Isla del Tesoro.',
  r3_filasverdes: 'Burbuja arcoíris de noche en la Biblioteca Mágica.',
  r3_calorfrio: 'Burbuja arcoíris de noche en el Castillo Píxel.',
  // Compañeros
  amigo: 'Pasa el nivel 3 y juega con tu equipo.',
  saltosGrande: 'Juega un tablero grande con tu equipo.',
  arcoiris: 'A veces una burbuja brilla. ¡Mira bien!',
  escondidos: 'Rescata a tu primer compañero.',
  equipoToca: 'Juega un nivel con amigos en tu equipo.',
  equipoLleno: 'Rescata a uno más con el equipo lleno.',
  // Jefes y manías
  zoom: 'Llega al Prado de las Mariposas.',
  nimNivel: 'Llega al nivel 5. ¡Hay un duelo!',
  trucoNim: 'Juega un duelo desde el nivel 15.',
  ayudasDuelo: 'Juega un duelo desde el nivel 10.',
  dueloTramo: 'Pelea con el jefe del final de un mundo.',
  dueloCruz: 'Pelea con el jefe del Espacio.',
  dueloBarra: 'Pelea con cualquier jefe.',
  diagonal: 'Pelea con un jefe del Valle Arcoíris.',
  mania_tope3: 'Pelea con el jefe de la Playa.',
  mania_minimo2: 'Pelea con el jefe del Reino de las nubes.',
  mania_candado: 'Pelea con el jefe del Bosque de hadas.',
  mania_dorada: 'Pelea con el jefe de la Feria.',
  mania_dosfilas: 'Pelea con el jefe del Fondo del mar.',
  mania_duras: 'Pelea con el jefe del Jardín de cerezos.',
  mania_rebrote: 'Pelea con el jefe del Mirador de los Globos.',
  mania_alreves: 'Pelea con el jefe del Campo de Lavanda.',
  // Modos de juego
  modoDificil: 'Acaba un mundo y juégalo de noche.',
  modoPesadilla: 'Acaba un mundo de noche, en difícil.',
  despedidos: 'Juega la Pesadilla con tu equipo.',
  memoria: 'Pasa el nivel 8 y juega a Memoria.',
  memoriaDificil: 'Juega a Memoria en difícil.',
  raid: 'Pasa el nivel 13 y entra en la raid.',
  raidCerca: 'En la raid, acércate a las burbujas.',
  raidSinToques: 'En la raid, gasta todos tus toques.',
  raidJefe: 'Juega la raid cuando baje el jefe.',
  raidDeposito: 'Entra en la raid de esta semana.',
  raidCaramelo: 'Busca en la raid una burbuja muy dura.',
  raidPinchos: 'Busca en la raid una burbuja que pincha.',
  raidCristal: 'Busca en la raid una burbuja que brilla mucho.',
  raidSorpresa: 'Busca en la raid una burbuja con regalo.',
  raidHielo: 'Busca en la raid una burbuja helada.',
  raidBurbujeante: 'Busca en la raid una burbuja con perlas.',
  raidPetalo: 'Busca en la raid una burbuja con flor.',
  raidMolinillo: 'Busca en la raid una burbuja que da vueltas.',
  raidCohete: 'Busca en la raid una burbuja que sale volando.',
  raidConcha: 'Busca en la raid una burbuja del mar.',
  carrera: 'Pasa el nivel 12 y entra en la carrera.',
  // Retos y pasaporte
  retosMapa: 'Mira arriba en el camino.',
  retos: 'Abre los retos de un mundo.',
  pasaporte: 'Cumple los 3 retos de un mundo.',
  // Tienda y regalos
  regaloSeguidos: 'Pasa el nivel 3 y abre tu regalo.',
  sinCorazones: 'Te lo cuento si te quedas sin corazones.',
  bote: 'Recoge los corazones que te manden tus amigos.',
  invitar: 'Abre Amigos y toca INVITAR.',
  llenarDia: 'Llena con monedas y vuelve a quedarte sin corazones.',
  pase: 'Pasa el nivel 9 y abre el pase.',
  hucha: 'Pasa el nivel 6 y abre la hucha.',
  tienda: 'Abre la tienda.',
  // Tus pops (tarea 708)
  popNuevo: 'Gana el último nivel de un mundo.',
  popsBiblioteca: 'Abre la pestaña Pops de la tienda.',
});
if (typeof module !== 'undefined') module.exports = PP_AGENDA_PISTAS;

;
// Fans of Pop · LA AGENDA DE LOLA (dominio puro; tarea 588): qué páginas están destapadas y cuáles son nuevas. Sin SAVE, reloj, azar ni DOM.
// El estado guardado es { saltadas, leidas }: `saltadas[k]` = Lola habría explicado k pero el jugador tenía los consejos apagados;
// `leidas[k]` = esa página nueva ya se abrió. Lo que Lola ya dijo (SAVE.tuto, los `vistos`) está sabido pero no es «nuevo».
// Los datos (capítulos y páginas) son de js/comun/agenda/agenda-datos.js. Todo lo devuelto va congelado.
'use strict';
const PP_AGENDA_R = (() => {
  const f = Object.freeze;
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  const estadoVacio = () => f({ saltadas: f({}), leidas: f({}) });
  // estado válido a partir de lo guardado (puede faltar, venir sin claves o con tipos raros)
  const normaliza = e => (e && typeof e === 'object' ? f({ saltadas: marcas(e.saltadas), leidas: marcas(e.leidas) }) : estadoVacio());
  const sabida = (pagina, vistos, estado) => {
    const v = vistos || {};
    return !!(v[pagina.k] || (pagina.tambien || []).some(x => v[x]) || (estado && estado.saltadas && estado.saltadas[pagina.k]));
  };
  const con = (estado, lista, k) => {
    const e = normaliza(estado);
    return e[lista][k] ? e : f({ ...e, [lista]: f({ ...e[lista], [k]: true }) });
  };
  const apuntaSaltada = (estado, k) => con(estado, 'saltadas', k);
  const lee = (estado, k) => con(estado, 'leidas', k);
  const esNueva = (k, estado) => !!(estado.saltadas[k] && !estado.leidas[k]);
  const paginasDe = datos => datos.flatMap(c => c.paginas);
  const nuevas = (datos, vistos, estado) => {
    const e = normaliza(estado);
    return f(paginasDe(datos).filter(p => esNueva(p.k, e)).map(p => p.k));
  };
  const capitulo = (c, vistos, e, primera) => {
    const sabidas = c.paginas.filter(p => sabida(p, vistos, e)).length;
    return f({
      id: c.id, titulo: c.titulo, icono: c.icono, color: c.color, total: c.paginas.length, sabidas,
      nuevas: c.paginas.filter(p => esNueva(p.k, e)).length, tapado: sabidas === 0, primera,
    });
  };
  const pagina = (c, p, vistos, e, n) => f({
    k: p.k, cap: c.id, capTitulo: c.titulo, titulo: p.titulo, icono: p.icono, color: c.color,
    sabida: sabida(p, vistos, e), nueva: esNueva(p.k, e), n,
  });
  const vista = (datos, vistos, estado) => {
    const e = normaliza(estado), paginas = [];
    const capitulos = datos.map(c => {
      const primera = paginas.length;   // índice 0-based, en `paginas` de la vista, de la primera página del capítulo
      c.paginas.forEach(p => paginas.push(pagina(c, p, vistos, e, paginas.length + 1)));
      return capitulo(c, vistos, e, primera);
    });
    return f({ total: paginas.length, sabidas: paginas.filter(p => p.sabida).length, capitulos: f(capitulos), paginas: f(paginas) });
  };
  // el aviso del librito del mapa cuando hay páginas nuevas (tarea 819, opción B de Pepins 11-12-2026): el número que lleva
  // su círculo rojo ('' sin nuevas; más de 9 se queda en '9+') y su saltito, cada SALTO_CADA_MS: cuánto sube, de 0 a 1, en el instante `ms`
  const SALTO_CADA_MS = 2000, SALTO_DURA = 0.3;
  const numeroAviso = n => (n > 9 ? '9+' : n > 0 ? String(n) : '');
  const salto = ms => {
    const k = (((ms % SALTO_CADA_MS) + SALTO_CADA_MS) % SALTO_CADA_MS) / SALTO_CADA_MS;
    return k < SALTO_DURA ? Math.sin((k / SALTO_DURA) * Math.PI) : 0;
  };
  const claves = datos => f(paginasDe(datos).flatMap(p => [p.k, ...(p.tambien || [])]));
  return f({ estadoVacio, normaliza, sabida, apuntaSaltada, lee, nuevas, vista, claves, numeroAviso, salto });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_R;

;
// Fans of Pop · LA AGENDA DE LOLA en el juego (aplicación; tarea 588, Pepins 05-12-2026): lo guardado en
// SAVE.agenda ({ saltadas, leidas }: js/comun/agenda/agenda-reglas.js), el librito de arriba a la derecha del camino con su aviso (número de páginas nuevas y saltito, tarea 819),
// y qué pasa cuando Lola se calla porque el jugador apagó sus consejos (el aviso 'pp-lola-callada' de js/comun/pantallas/lola.js):
// esa página se destapa igual y queda como NUEVA hasta que se abre. La ventana del diario es de js/comun/agenda/agenda-vista.js.
// · vista() · hayNueva() · lee(k) · botonMapa(c, x, y, {lado, etiqueta}): lo pinta y apunta su toque en PP_BOTONES_MAPA (js/comun/camino/mapa.js).
'use strict';
const PP_AGENDA = (() => {
  const R = PP_AGENDA_R;
  const estado = () => R.normaliza(SAVE.agenda);
  // los capítulos que van tras un interruptor (entorno.js): Amigos (bote e invitar) hasta que se abra la tarea 756, y el Espacio Profundo solo en pruebas hasta la tarea 755
  const ABIERTO = Object.freeze({ bote: () => ppAmigosBote(), espacio: () => ppEsPruebas(), pops: () => PP_POPS_JUEGO.activo() });
  const datos = () => PP_AGENDA_DATOS.filter(c => !c.solo || (ABIERTO[c.solo] ? ABIERTO[c.solo]() : false));
  const vista = () => R.vista(datos(), SAVE.tuto, estado());
  const algunaNueva = () => R.nuevas(datos(), SAVE.tuto, estado()).length > 0;
  const hayNueva = algunaNueva;
  const guarda = e => { SAVE.agenda = { saltadas: { ...e.saltadas }, leidas: { ...e.leidas } }; ppGuarda(); };
  // abrir una página nueva la apaga
  function lee(k) {
    const e = estado();
    if (e.saltadas[k] && !e.leidas[k]) guarda(R.lee(e, k));
  }
  // Lola iba a explicar `k` con los consejos apagados: si la página no estaba sabida, se apunta como nueva
  function alCallarLola(k) {
    const pag = PP_AGENDA_DATOS.flatMap(c => c.paginas).find(p => p.k === k || p.tambien.includes(k));
    if (!pag || R.sabida(pag, SAVE.tuto, estado())) return;
    guarda(R.apuntaSaltada(estado(), pag.k));
  }
  hook('pp-lola-callada', alCallarLola);

  // el librito del camino: el dibujo de Yoshi (ag-boton, tarea 592, la A que eligió Pepins el 05-12-2026; herramientas/comfyui/pop/preparar_agenda.py),
  // que se pide la primera vez que se pinta; hasta que llega, el librito rosa por código de la tarea 588. Se balancea un poco
  let pedido = false;
  function libroYoshi() {
    if (!pedido) { pedido = true; ppCargaUna('ag-boton', ppDibujoRuta('ag-boton'), () => new Image()).then(ok => { if (!ok) pedido = false; }); }   // si no llegó, se pide en el siguiente pintado
    return PP_IMG['ag-boton'];
  }
  function pintaLibroCodigo(c) {
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-14, -24, 34, 48, 6); c.fill();   // las hojas, asomando por la derecha
    c.fillStyle = '#ff4f9a'; c.beginPath(); c.roundRect(-24, -27, 40, 54, 8); c.fill();   // el lomo
    c.fillStyle = '#ff9cc8'; c.beginPath(); c.roundRect(-19, -27, 37, 54, 8); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#b8236a'; c.stroke();
    c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(-14, -22, 27, 44, 5); c.stroke(); c.setLineDash([]);   // la costura
    c.fillStyle = '#ffe36e'; c.fillRect(-3, -27, 7, 54);   // la cinta
    c.fillStyle = '#ff4f6e'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -14, 0, -7); c.bezierCurveTo(8, -14, 14, -4, 0, 6); c.fill();
  }
  function pintaLibro(c, x, y, t, lado) {
    const im = libroYoshi();
    c.save(); c.translate(x, y); c.rotate(0.06 * Math.sin(t / 700));
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';   // los caminos píxel lo dejan apagado
    if (im) { const h = lado, w = h * im.width / im.height; c.drawImage(im, -w / 2, -h / 2, w, h); } else { c.scale(lado / 54, lado / 54); pintaLibroCodigo(c); }   // el de código mide 54 de alto
    c.restore();
  }
  // lo pinta en (x, y) y apunta su toque; lado = alto del dibujo; etiqueta = false para no escribir «Agenda» debajo
  // con páginas nuevas: círculo rojo con cuántas son, y el librito salta (tarea 819, opción B de Pepins 11-12-2026); los regalos listos de la barra suman (tarea 823)
  const SALTO_PX = 14;
  function pintaAviso(c, x, y, n) {
    c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    ppTexto(c, n, x, y + 1, n.length > 1 ? 14 : 18, '#fff', 'center', '#c4161c');
  }
  function botonMapa(c, x, y, { lado = 60, etiqueta = true } = {}) {
    const t = performance.now();
    const n = R.numeroAviso(R.nuevas(datos(), SAVE.tuto, estado()).length + PP_AGENDA_REGALOS.listos()), dy = n ? -SALTO_PX * R.salto(t) : 0;
    pintaLibro(c, x, y + dy, t, lado);
    if (n) pintaAviso(c, x + lado * 0.38, y - lado * 0.42 + dy, n);
    if (etiqueta) ppTexto(c, tr('Agenda'), x, y + lado / 2 + 8, 16, '#b8236a', 'center', '#fff');
    PP_BOTONES_MAPA.push({ x, y, r: Math.max(28, lado / 2), f: () => PP_AGENDA_VISTA.abre() });
  }
  return Object.freeze({ vista, hayNueva, lee, alCallarLola, botonMapa });
})();

;
// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA (dominio puro; tarea 823, opción B «barra con un regalo cada 10 páginas» de Pepins, 11-12-2026):
// qué tramos tiene la barra, cuáles están listos para recoger y qué se da al recogerlos. Sin SAVE, reloj, azar ni DOM.
// · tramos(total, cfg): un tramo cada cfg.cada páginas (sus premios van por turnos de cfg.premios) y el cofre al completar la agenda (`k` 'fin').
// · cuenta(vista): las páginas que cuentan, las destapadas menos las saltadas sin abrir (tarea 813): una saltada cuenta al abrirla.
// · barra(total, cuenta, recogidos, cfg): los tramos con `hecho` y `listo`, y la lista de los listos. · ventana(barra, max): los que se ven.
// · recoge(recogidos, ks) · suma(premios).
// `recogidos` es lo guardado ({ '10': true, fin: true }); el cofre se da una sola vez aunque luego se abran capítulos nuevos.
'use strict';
const PP_AGENDA_REGALOS_R = (() => {
  const f = Object.freeze;
  const FIN = 'fin';
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  function tramos(total, cfg) {
    if (!(total > 0) || !(cfg.cada > 0) || !cfg.premios.length) return f([]);
    const lista = [];
    for (let n = cfg.cada; n < total; n += cfg.cada) lista.push(f({ k: String(n), n, premio: cfg.premios[lista.length % cfg.premios.length], cofre: false }));
    lista.push(f({ k: FIN, n: total, premio: cfg.cofre, cofre: true }));
    return f(lista);
  }
  const cuenta = vista => vista.paginas.filter(p => p.sabida && !p.nueva).length;
  function barra(total, n, recogidos, cfg) {
    const r = marcas(recogidos);
    const lista = tramos(total, cfg).map(t => f({ ...t, hecho: !!r[t.k], listo: !r[t.k] && n >= t.n }));
    return f({ total, cuenta: n, tramos: f(lista), listos: f(lista.filter(t => t.listo)) });
  }
  // lo que cabe en la barra del móvil: `max` tramos desde el último recogido (el primero sin recoger, si no hay ninguno) más el cofre, repartidos
  // a lo ancho (`pos`, de 0 a 100) y cuánto se llena (`lleno`, de 0 a 100) según las páginas entre un tramo y el siguiente
  function ventana(B, max = 5) {
    const normales = B.tramos.filter(t => !t.cofre), cofre = B.tramos.filter(t => t.cofre);
    const primero = normales.findIndex(t => !t.hecho), desde = Math.max(0, Math.min((primero < 0 ? normales.length : primero) - 1, normales.length - max));
    const lista = [...normales.slice(desde, desde + max), ...cofre];
    if (!lista.length) return f({ tramos: f([]), lleno: 0 });
    const pos = i => (lista.length > 1 ? 10 + (90 * i) / (lista.length - 1) : 100);
    const tramos = lista.map((t, i) => f({ ...t, pos: pos(i) }));
    const antes = desde > 0 ? normales[desde - 1].n : 0;
    let lleno = B.cuenta >= lista[0].n ? 100 : (pos(0) * Math.max(0, B.cuenta - antes)) / (lista[0].n - antes);
    for (let i = 0; i < lista.length - 1; i++) {
      if (B.cuenta >= lista[i].n && B.cuenta < lista[i + 1].n) lleno = pos(i) + ((pos(i + 1) - pos(i)) * (B.cuenta - lista[i].n)) / (lista[i + 1].n - lista[i].n);
    }
    return f({ tramos: f(tramos), lleno: Math.max(0, Math.min(100, lleno)) });
  }
  const recoge = (recogidos, ks) => f({ ...marcas(recogidos), ...Object.fromEntries(ks.map(k => [k, true])) });
  // varios premios en uno ({ monedas, perlas, infinitas, ayudas }), para entregarlos de golpe
  function suma(premios) {
    const t = { monedas: 0, perlas: 0, infinitas: 0, ayudas: {} };
    for (const p of premios) {
      for (const k of ['monedas', 'perlas', 'infinitas']) t[k] += p[k] || 0;
      for (const a in p.ayudas || {}) t.ayudas[a] = (t.ayudas[a] || 0) + p.ayudas[a];
    }
    return f({ ...t, ayudas: f(t.ayudas) });
  }
  return f({ FIN, tramos, cuenta, barra, ventana, recoge, suma, normaliza: marcas });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_REGALOS_R;

;
// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA en el juego (aplicación y su trozo de ventana; tarea 823, opción B de Pepins 11-12-2026,
// boceto /mnt/project-files/pop-agenda-regalos/opciones.png): una barra arriba del índice de la agenda con un regalo cada 10 páginas y un cofre
// al completarla. Un regalo listo lleva su punto rojo (y suma en el aviso del librito del mapa); tocarlo abre un globo con lo que trae y ¡RECOGER!,
// que entrega de golpe todos los listos. Las reglas, js/comun/agenda/agenda-regalos-reglas.js; los premios, PP_CFG.agendaRegalos; lo recogido, SAVE.agendaRegalos.
// Para todos desde el 11-12-2026 (Pepins lo probó en la alfa y eligió «Abrir a todos»; antes, solo en pruebas).
// · barra() · listos() · html() · engancha(t, repinta) · logros()
'use strict';
const PP_AGENDA_REGALOS = (() => {
  const R = PP_AGENDA_REGALOS_R;
  function barra() {
    const V = PP_AGENDA.vista();
    return R.barra(V.total, R.cuenta(V), SAVE.agendaRegalos, PP_CFG.agendaRegalos);
  }
  const listos = () => barra().listos.length;
  const icono = t => {
    if (t.cofre) return 'i-cofre';
    const p = t.premio, ay = Object.keys(p.ayudas || {});
    if (ay.length === 1 && !p.monedas) return (PP_CFG.ayudas[ay[0]] && PP_CFG.ayudas[ay[0]].icono) || 'i-' + ay[0];
    return ay.length ? 'i-regalo' : p.infinitas ? 'i-infinito' : 'i-moneda';
  };
  const img = k => `<img src="${ppDibujoRuta(k)}" alt="">`;
  const paso = t => `<button type="button" class="pp-agr-paso${t.hecho ? ' pp-agr-hecho' : ''}${t.listo ? ' pp-agr-listo' : ''}${t.cofre ? ' pp-agr-cofre' : ''}"
    style="left:${t.pos}%" data-agr="${t.k}" ${t.listo ? '' : 'tabindex="-1"'}>${img(icono(t))}${t.hecho ? '<i>✓</i>' : ''}<span>${t.n}</span></button>`;
  // la barra, con su cuenta encima: los tramos que caben (R.ventana) y el cofre; vacía si no hay páginas
  function html() {
    const B = barra(), W = R.ventana(B);
    if (!W.tramos.length) return '';
    return `<div class="pp-agr"><div class="pp-agr-t">${tr('{n} de {t} páginas', { n: B.cuenta, t: B.total })}</div>
      <div class="pp-agr-pista"><div class="pp-agr-lleno" style="width:${W.lleno}%"></div>${W.tramos.map(paso).join('')}</div></div>`;
  }
  const titulo = L => (L.length > 1 ? tr('¡Tus regalos!') : L[0].cofre ? tr('¡Agenda completa!') : tr('¡{n} páginas!', { n: L[0].n }));
  // entrega todos los listos de golpe; `repinta` vuelve a pintar la agenda
  function recoge(repinta) {
    const L = barra().listos;
    if (!L.length) return;
    for (const t of L) ppDaPremio(t.premio, { motivo: 'agenda', clave: 'agenda:' + t.k });   // uno a uno: cada uno con su clave para el servidor (sus perlas)
    SAVE.agendaRegalos = { ...R.recoge(SAVE.agendaRegalos, L.map(t => t.k)) };
    ppGuarda(); play('ppPremio'); ppVibra([20, 30, 20]);
    repinta();
  }
  function globo(t, repinta) {
    const L = barra().listos;
    if (!L.length || t.querySelector('.pp-agr-globo')) return;
    const g = document.createElement('div'); g.className = 'pp-agr-globo';
    const marco = L.some(x => x.cofre) ? `<p class="pp-agr-marco">${tr('¡Y el marco «Agenda de Lola» para tu perfil!')}</p>` : '';   // el cofre trae además el marco
    g.innerHTML = `<b>${titulo(L)}</b>${ppPremioCandyHtml(R.suma(L.map(x => x.premio)), 34)}${marco}${img('sl-lola').replace('<img', '<img class="pp-agr-lola"')}`;
    g.appendChild(ppBoton(tr('¡RECOGER!'), 'pp-btn', () => recoge(repinta)));
    t.appendChild(g);
  }
  function engancha(t, repinta) {
    t.querySelectorAll('.pp-agr-listo').forEach(b => { b.onclick = () => { play('select'); globo(t, repinta); }; });
  }
  // el marco «Agenda de Lola» (tarea 823) es de quien recogió el cofre: el logro 'agenda' del perfil (js/comun/coleccion/perfil-juego.js)
  const logros = () => (R.normaliza(SAVE.agendaRegalos)[R.FIN] ? { agenda: true } : {});
  return Object.freeze({ barra, listos, html, engancha, logros });
})();

;
// Fans of Pop · LA AGENDA DE LOLA, la ventana (adaptador de pantalla; tarea 588, estilo A «diario de tela» elegido por Pepins el 05-12-2026:
// /mnt/project-files/tarea-588/bocetos-estilos.png). Un diario rosa a pantalla completa: el índice con los 7 capítulos y una pestaña de color por
// capítulo en el borde y, arriba, la barra de regalos (tarea 823: js/comun/agenda/agenda-regalos.js); cada página, el dibujo y la frase de Lola (la misma de PP_TUTO); lo que aún no has descubierto, en un sobre cerrado.
// Tapa, cinta washi y sobre son el arte de Yoshi (ag-*, tarea 592, herramientas/comfyui/pop/preparar_agenda.py).
// Se pasa de página con las flechas o deslizando. Qué está destapado lo dice PP_AGENDA (js/comun/agenda/agenda-juego.js); el estilo, css/agenda.css.
// · abre(i, volver): i = número de página (0 = la primera) o null para el índice; volver = adónde va la X (ppCierra, u Opciones).
'use strict';
const PP_AGENDA_VISTA = (() => {
  const S = { i: null, volver: null };
  const img = (k, clase) => `<img class="${clase}" src="${ppDibujoRuta(k)}" alt="">`;
  const lola = texto => `<div class="pp-ag-lola">${img('sl-lola', 'pp-ag-lola-cara')}<p class="pp-ag-bocadillo">${texto}</p></div>`;
  const frase = k => tr(PP_TUTO[k][0].t);
  const pista = k => (PP_AGENDA_PISTAS[k] ? `<b>${tr('Pista:')}</b> ${tr(PP_AGENDA_PISTAS[k])}` : tr('¡Aún no te lo he contado!'));   // la pista de una página tapada (tarea 652)

  // la primera fila del índice: la Torre del CEO, con un piso por región (tarea 619; Pepins, 09-12-2026)
  const torre = () => `<button type="button" class="pp-ag-cap pp-ag-torre"><img class="pp-ag-cap-ico" src="${ppDibujoRuta('to-torre')}" alt="">
        <span>${tr('La Torre Interdimensional')}</span><b>${tr('{n} pisos', { n: Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR) })}</b></button>`;
  function indice(V) {
    const fila = (c, n) => {
      const nombre = c.tapado ? '¿¿¿ ??? ???' : tr(c.titulo), cuenta = c.tapado ? tr('tapado') : `${c.sabidas}/${c.total}`;
      return `<button type="button" class="pp-ag-cap${c.tapado ? ' pp-ag-tapado' : ''}${c.nuevas ? ' pp-ag-nueva' : ''}" data-cap="${n}">
        ${img(c.tapado ? 'i-cofre' : c.icono, 'pp-ag-cap-ico')}<span>${nombre}</span><b>${cuenta}</b></button>`;
    };
    const regalos = PP_AGENDA_REGALOS.html();   // la barra de regalos (tarea 823), que ya lleva la cuenta de páginas
    return `<div class="pp-ag-titulo">${tr('La agenda de Lola')}</div><p class="pp-ag-sub">${tr('Todo lo que te he enseñado')}</p>${regalos}
      <div class="pp-ag-lista">${torre()}${V.capitulos.map(fila).join('')}</div>
      ${regalos ? '' : `<p class="pp-ag-cuenta">${tr('Has descubierto {n} de {t} páginas', { n: V.sabidas, t: V.total })}</p>`}`;
  }
  function pagina(p) {
    const cabeza = `<div class="pp-ag-capnom" style="--c:${p.color}">${tr(p.capTitulo)}</div>`;
    if (!p.sabida) {
      return `${cabeza}<div class="pp-ag-pagtit">¿¿¿ ??? ???</div>
        <div class="pp-ag-sobre">${img('ag-sobre', 'pp-ag-sobre-img')}<b>${tr('Página secreta')}</b></div>
        <p class="pp-ag-pista">${tr('Sigue jugando para descubrirla.')}</p>${lola(pista(p.k))}`;
    }
    return `${cabeza}<div class="pp-ag-pagtit">${tr(p.titulo)}${p.nueva ? `<span class="pp-ag-nuevo">${tr('¡NUEVA!')}</span>` : ''}</div>
      <div class="pp-ag-dibujo">${img(p.icono, 'pp-ag-pegatina')}</div>${lola(frase(p.k))}`;
  }
  function pie(V) {
    if (S.i === null) return '';
    return `<div class="pp-ag-pie"><button type="button" class="pp-ag-flecha" data-ir="-1" aria-label="${tr('Anterior')}">&lt;</button>
      <div class="pp-ag-centro"><span>${tr('página {n} de {t}', { n: S.i + 1, t: V.total })}</span>
      <button type="button" class="pp-ag-indice">${tr('ÍNDICE')}</button></div>
      <button type="button" class="pp-ag-flecha" data-ir="1" aria-label="${tr('Siguiente')}">&gt;</button></div>`;
  }
  // las pestañas se reparten en el alto del libro, así caben todas aunque haya más capítulos (tarea 778: con 10 se salían por abajo)
  const pestanas = (V, actual) => `<div class="pp-ag-pests">${V.capitulos.map((c, n) =>
    `<button type="button" class="pp-ag-pest${c.id === actual ? ' pp-ag-pest-on' : ''}${c.nuevas ? ' pp-ag-pest-nueva' : ''}" data-cap="${n}" style="--c:${c.color}" aria-label="${c.tapado ? '' : tr(c.titulo)}"></button>`).join('')}</div>`;

  function ve(i) { play('select'); S.i = i; pinta(); }
  function engancha(t, V) {
    t.querySelectorAll('[data-cap]').forEach(b => { b.onclick = () => ve(V.capitulos[+b.dataset.cap].primera); });
    t.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => ve((S.i + +b.dataset.ir + V.total) % V.total); });
    const ind = t.querySelector('.pp-ag-indice'); if (ind) ind.onclick = () => ve(null);
    PP_AGENDA_REGALOS.engancha(t, pinta);
    const tor = t.querySelector('.pp-ag-torre'); if (tor) tor.onclick = () => { play('select'); const v = S.volver; ppHistoriaTorre(() => abre(null, v)); };   // al seguir, vuelve al índice
    const libro = t.querySelector('.pp-ag-libro'); let x0 = null;   // deslizar el dedo pasa de página
    libro.onpointerdown = e => { x0 = e.clientX; };
    libro.onpointerup = e => { if (x0 === null || S.i === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) ve((S.i + (dx < 0 ? 1 : -1) + V.total) % V.total); };
  }
  function pinta() {
    const V = PP_AGENDA.vista(), p = S.i === null ? null : V.paginas[S.i];
    const pest = pestanas(V, p ? p.cap : null);
    const t = ppAbre(`<div class="pp-ag-tapa"></div><div class="pp-ag-libro">${img('ag-washi', 'pp-ag-washi')}${img('ag-washi', 'pp-ag-washi pp-ag-washi2')}${pest}
      <div class="pp-ag-hoja">${p ? pagina(p) : indice(V)}</div></div>${S.i === null ? img('pg-unicornio', 'pp-ag-adorno pp-ag-adorno1') + img('pg-cupcake', 'pp-ag-adorno pp-ag-adorno2') : ''}${pie(V)}`);
    t.classList.add('pp-agenda');
    ppBotonVolver(t, () => { const f = S.volver || ppCierra; S.volver = null; f(); }, { tema: 'tienda', titulo: tr('La agenda de Lola') });
    engancha(t, V);
    if (p && p.nueva) PP_AGENDA.lee(p.k);
  }
  function abre(i = null, volver = ppCierra) { S.i = i; S.volver = volver; pinta(); }
  return Object.freeze({ abre });
})();

;
// Fans of Pop · CARRERA DE GLOBOS (ventana; tarea 125, ADR 309, boceto B elegido por Pepins el 05-12-2026): el botón del lateral del
// camino y la ventana: arriba el cielo con tu globo y tus 4 vecinos en grande; debajo la clasificación de los 10; pegatinas de ánimo,
// ¡A JUGAR! y Lola narrando. Pantalla completa (tarea 866, opción D de Pepins, 13-12-2026): arriba una tira con los 5 primeros (solo los que
// cobran premio, Pepins 16-12-2026) con su puesto, sus puntos y el premio que se llevarían (Pepins, 14-12-2026), y el cielo con tus vecinos en grande. Al acabar, el podio de galletas y la cesta de picnic con el premio. Estilo: css/carrera.css.
// Dibujos de Yoshi (img-liso/ca-*, elegidos por Pepins el 05-12-2026; herramientas/comfyui/pop/pedidos_carrera.py); los globos son los de la Feria.
'use strict';
const PP_CARRERA_VISTA = (() => {
  const J = () => PP_CARRERA_JUEGO, R = PP_CARRERA;
  const COLORES = ['celeste', 'amarillo', 'menta', 'naranja', 'rosa'];
  // un dibujo de Yoshi de la carrera (img-liso/ca-<k>.png)
  const dibujoCa = (k, clase, px) => `<img class="${clase}" src="${ppDibujoRuta('ca-' + k)}" alt=""${px ? ` style="width:${px}px"` : ''}>`;
  // las pegatinas de ánimo
  const PEGATINAS = Object.freeze(['corazon', 'estrella', 'risa', 'flor']);
  const pegatina = (k, px) => dibujoCa('peg-' + k, 'pp-carrera-peg', px);

  const nombre = id => (id === 'tu' ? tr('Tú') : tr((J().empleado(id) || { nombre: id }).nombre));
  const dibujo = id => (id === 'tu' ? 'sl-' + ((PP_P && PP_P.equipo && PP_P.equipo[0]) || 'bunny') : 'sl-' + ((J().empleado(id) || { dibujo: 'becario' }).dibujo));
  const color = (C, id) => (id === 'tu' ? 'rosa' : COLORES[C.estado.ids.indexOf(id) % 4]);
  const chapa = id => (id === 'tu' ? '' : ` <b class="pp-carrera-ceo">${tr('CEO')}</b>`);

  // un globo del cielo: el globo de la Feria, el compañero colgando y su nombre
  const subida = fila => (1 + (fila.puntos / R.REGLAS.meta) * 50) + '%';
  // `desde` (solo en tu globo): los puntos que tenías la última vez que miraste; el globo sale de ahí y sube hasta su sitio
  function globo(C, fila, k, desde) {
    const el = document.createElement('div');
    el.className = 'pp-carrera-globo' + (fila.id === 'tu' ? ' pp-tu' : '');
    el.style.left = (3 + k * 19.5) + '%';
    el.style.bottom = desde == null ? subida(fila) : subida({ puntos: desde });
    if (desde != null) {
      el.classList.add('pp-sube');
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.bottom = subida(fila); }));
    }
    el.innerHTML = ppFeriaGloboHtml(color(C, fila.id));
    el.appendChild(ppMiniatura(dibujo(fila.id), fila.id === 'tu' ? 84 : 68));
    el.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${nombre(fila.id)}</span>`);
    el.dataset.id = fila.id;
    return el;
  }
  function cielo(C, clasif, desde) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cielo';
    caja.innerHTML = `<div class="pp-carrera-nube">${dibujoCa('nube', 'pp-carrera-nube-img')}<span>${tr('¡Merienda en la nube!')} · ${R.REGLAS.meta}</span></div>`;
    const ver = R.vecinos(clasif);
    ver.forEach((id, k) => caja.appendChild(globo(C, clasif.find(x => x.id === id), k, id === 'tu' ? desde : null)));
    return caja;
  }
  // el premio de un puesto, grande y en columna: las monedas y, justo debajo, el regalo con sus ayudas (salen al azar al cobrar)
  function premioHtml(puesto) {
    const P = R.PREMIOS[puesto - 1];
    if (!P) return '';
    return `<span class="pp-carrera-premio"><span>${ppIcono('i-moneda', 22)}${P.monedas}</span>${P.ayudas ? `<span class="pp-carrera-regalo">${ppIcono('i-regalo', 22)}x${P.ayudas}</span>` : ''}</span>`;
  }
  // qué puede traer el regalo: una ayuda al azar de estas
  function queTrae() {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-trae';
    caja.innerHTML = `<span>${tr('El regalo trae una ayuda al azar:')}</span>` + R.AYUDAS.map(k => ppIconoAyuda(k, 26)).join('');
    return caja;
  }
  // la tira de arriba: solo los 5 primeros (los que cobran premio), con su puesto, sus puntos y su premio; el resto, en la lista del final
  function tira(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-tira';
    for (const x of clasif.slice(0, R.REGLAS.premiados)) {
      const c = document.createElement('div');
      c.className = 'pp-carrera-cara' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      c.innerHTML = `<b>${tr('{p}.º', { p: x.puesto })}</b>`;
      c.appendChild(ppMiniatura(dibujo(x.id), 30));
      c.insertAdjacentHTML('beforeend', `<span>${x.puntos}/${R.REGLAS.meta}</span>${premioHtml(x.puesto)}`);
      caja.appendChild(c);
    }
    return caja;
  }
  // la clasificación de los 10, con la barra de cada uno; los 5 primeros con el número naranja (premio)
  function lista(C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lista';
    for (const x of clasif) {
      const fila = document.createElement('div');
      fila.className = 'pp-carrera-fila' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      fila.innerHTML = `<span class="pp-carrera-num">${x.puesto}</span>`;
      fila.appendChild(ppMiniatura(dibujo(x.id), 28));
      fila.insertAdjacentHTML('beforeend', `<span class="pp-carrera-quien">${nombre(x.id)}${chapa(x.id)}</span>`
        + `<span class="pp-carrera-barra"><i style="width:${(x.puntos / R.REGLAS.meta) * 100}%"></i></span><span class="pp-carrera-pts">${x.puntos}/${R.REGLAS.meta}</span>`);
      caja.appendChild(fila);
    }
    return caja;
  }
  // el botón del podio (en el cielo, arriba a la izquierda): abre y cierra encima del cielo la clasificación entera
  function botonPodio(cielo, C, clasif) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-podio-btn';
    b.innerHTML = `${dibujoCa('podio', 'pp-carrera-podio-ico')}<span>${tr('Clasificación')}</span>`;
    b.onclick = () => {
      play('select');
      const abierta = cielo.querySelector('.pp-carrera-tabla');
      if (abierta) { abierta.remove(); return; }
      const tabla = document.createElement('div'); tabla.className = 'pp-carrera-tabla';
      tabla.appendChild(lista(C, clasif));
      tabla.appendChild(ppBoton(tr('Cerrar'), 'pp-btn pp-carrera-cerrar', () => { play('select'); tabla.remove(); }));
      cielo.appendChild(tabla);
    };
    return b;
  }
  // Lola, abajo, con su frase
  function lola(texto) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lola';
    caja.appendChild(ppMiniatura('sl-lola', 60));
    caja.insertAdjacentHTML('beforeend', `<p>${texto}</p>`);
    return caja;
  }
  const frase = (C, clasif) => {
    const r = PP_CARRERA_NARRA.dice({ clasif, ultimos: C.ultimos || [], fin: J().fin(), nombre: id => nombre(id), excusas: PP_CARRERA_DATOS.EXCUSAS.map(e => tr(e)) });
    return tr(r.t, r.v);
  };
  // las pegatinas: al tocar una, vuela hasta un rival de los que se ven y Lola dice que le ha gustado
  function animo(t, C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-animo';
    caja.innerHTML = `<span>${tr('Ánimo:')}</span>`;
    for (const k of PEGATINAS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-pegatina'; b.innerHTML = pegatina(k, 30);
      b.setAttribute('aria-label', tr('Mandar ánimo'));
      b.onclick = () => manda(t, k);
      caja.appendChild(b);
    }
    return caja;
  }
  function manda(t, k) {
    const rivales = [...t.querySelectorAll('.pp-carrera-globo:not(.pp-tu)')];
    if (!rivales.length) return;
    play('ppPop', 0);
    const g = rivales[Math.floor(Math.random() * rivales.length)];
    const p = document.createElement('span'); p.className = 'pp-carrera-vuela'; p.innerHTML = pegatina(k, 34);
    g.appendChild(p); setTimeout(() => p.remove(), 1400);
    const txt = t.querySelector('.pp-carrera-lola p');
    if (txt) txt.textContent = tr('¡A {nombre} le ha encantado!', { nombre: nombre(g.dataset.id) });
  }
  // el final: el podio de galletas de Yoshi con los 3 primeros de la clasificación encima de su montón (el 1.º en medio)
  function podio(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-podio';
    caja.innerHTML = dibujoCa('podio', 'pp-carrera-podio-img');
    clasif.slice(0, 3).forEach((x, k) => {
      const g = document.createElement('div'); g.className = 'pp-carrera-galleta pp-p' + (k + 1);
      g.appendChild(ppMiniatura(dibujo(x.id), k ? 50 : 62));
      g.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${tr('{p}.º', { p: k + 1 })} ${nombre(x.id)}</span>`);
      caja.appendChild(g);
    });
    return caja;
  }
  // la cesta de picnic de Yoshi con tu premio dentro
  function cesta(p) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cesta';
    const cosas = [p.monedas ? ppMonedasHtml(p.monedas, 26) : ''];
    for (const k in p.ayudas) cosas.push(`<span class="pp-precio">${ppIconoAyuda(k, 26)}${p.ayudas[k]}</span>`);
    caja.innerHTML = `${dibujoCa('cesta', 'pp-carrera-cesta-img')}<div class="pp-carrera-cesta-dentro">${cosas.join(' ')}</div>`;
    return caja;
  }
  function final(t, C, clasif) {
    t.appendChild(podio(clasif));
    const F = J().fin();
    if (F.premio) t.appendChild(cesta(F.premio));
    const texto = F.premio ? tr('¡RECOGER!') : tr('¡OTRA CARRERA!');
    t.appendChild(ppBoton(texto, 'pp-btn pp-carrera-jugar', () => {
      const p = J().recoge();
      if (p) { play('ppVictoria'); PP_FERIA_LIENZO.estallaEn(t.querySelector('.pp-carrera-cesta'), 60); }
      setTimeout(() => { if (!$pp('#pp-modal').hidden) abre(); }, p ? 900 : 0);
      ppPintaLateral(); ppRefrescaTodo();
    }));
  }
  // el saltito con confeti de tu globo si has adelantado puestos desde la última vez
  function saltito(t, C, puesto, puntos) {
    const antes = C.visto && C.visto.puesto;
    if (antes && puesto < antes) {
      const g = t.querySelector('.pp-carrera-globo.pp-tu');
      if (g) { setTimeout(() => { g.classList.add('pp-salta'); PP_FERIA_LIENZO.estallaEn(g, 40); }, 1700); }   // cuando acaba de subir
    }
    J().vio(puesto, puntos);
  }
  function abre() {
    const C = J().alDia(), clasif = R.clasificacion(C.estado), tu = clasif.find(x => x.id === 'tu');
    const t = ppAbre(`<h2>${tr('¡Carrera de globos!')}</h2><p class="pp-carrera-info">${tr('Carrera {n} · premio a los 5 primeros', { n: C.estado.numero })}`
      + ` · ${tr('premios hoy {c}/{t}', { c: J().cobradasHoy(), t: R.REGLAS.topeDia })}</p>`, true);
    t.classList.add('pp-ventana-carrera');
    if (C.fin) { final(t, C, clasif); t.appendChild(lista(C, clasif)); }
    else {
      t.appendChild(tira(clasif));
      t.appendChild(queTrae());
      const antes = C.visto && C.visto.puntos, desde = antes != null && antes < tu.puntos ? antes : null;
      const cie = cielo(C, clasif, desde);
      cie.appendChild(botonPodio(cie, C, clasif));
      t.appendChild(cie);
      t.appendChild(animo(t, C, clasif));
      t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn pp-carrera-jugar', () => { ppCierra(); ppPintaLateral(); ppEntra(); }));
    }
    t.appendChild(lola(frase(C, clasif)));
    PP_FERIA_LIENZO.pon(t);   // el confeti de la Feria: estalla al tocar y en el saltito (js/comun/feria/feria-fiesta-lienzo.js)
    ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); });
    if (!C.fin) saltito(t, C, tu.puesto, tu.puntos);
    ppTutorial('carrera');   // Lola lo explica la primera vez (js/comun/pantallas/lola.js)
  }
  // el botón del lateral del camino (js/comun/tienda/ofertas.js): tu puesto y aviso si hay premio por recoger
  function botonLateral(L) {
    if (!J().abierta()) return;
    const C = J().alDia(), tu = R.clasificacion(C.estado).find(x => x.id === 'tu');
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-lado pp-lado-carrera' + (C.fin ? ' pp-aviso' : '');
    b.innerHTML = `<span class="pp-carrera-icono">${ppFeriaGloboHtml('rosa')}</span><b>${C.fin ? tr('¡Meta!') : tr('{p}.º', { p: tu.puesto })}</b>`;
    b.onclick = () => { play('select'); abre(); };
    L.appendChild(b);
  }
  return Object.freeze({ abre, botonLateral });
})();

;
// Fans of Pop · PANTALLA DE COMPAÑEROS: EL ÁLBUM (tarea #142, ADR 157; boceto aprobado por Pepins, 19-11-2026). El botón COMPAÑEROS del
// menú abre una ventana con dos pestañas: ÁLBUM (aquí) y MI EQUIPO (js/comun/coleccion/pantalla-equipo.js). El álbum
// enseña cada página con su contador y su barra, las cartas de los que tienes (borde de su rareza, estrellas y el modo en el que ayudan)
// y la silueta «?» de los que faltan (la de verdad, con su pista, si es un escondido: ADR 199; marco dorado a las 5 estrellas). Tocar una carta abre su ficha: subir una estrella, comprarlo si es de la tienda o cómo se consigue.
// Las reglas son las de js/comun/coleccion/coleccion.js; lo que hay que enseñar sale de js/comun/coleccion/companeros-vista.js. Aquí solo se pinta y se pregunta.
'use strict';
const PP_ALB = { tab: 'album', modo: 'N', aviso: '', vigia: null };   // vigia: el que mira qué dorados se ven (ppAlbBrilloVisible)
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
// sus clases: rareza y estrellas si lo tienes (dorado a las 5), «falta» si no, su silueta si tiene dibujo y, si es un escondido, también la suya (ADR 199)
function ppAlbCartaClase(c, extra) {
  const base = c.tiene ? `pp-cm-${c.rar} pp-cm-s${c.est}${c.dorado ? ' pp-cm-dorado' : ''}` : `pp-cm-falta${c.silueta ? ' pp-cm-silueta' : ''}${c.escondido ? ' pp-cm-escondido' : ''}${c.premio ? ` pp-cm-${c.rar} pp-cm-premio` : ''}`;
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
const ppAlbCartaDibujo = (c, id, lado) => ppCompFijo(c.silueta ? ppCompSombra(id, lado) : ppCompMini(id, lado, !c.tiene && !c.premio));   // imagen fija, no lienzo (tarea 833)
// `extra`: una clase más (en Mi equipo, 'pp-cm-puesto'); `alTocar`: qué hace al tocarla
function ppAlbCarta(e, id, extra, alTocar) {
  const c = PP_COMP_VISTA.carta(e, id), b = document.createElement('button');
  b.type = 'button'; b.className = ppAlbCartaClase(c, extra);
  // los místicos y el mítico no suben de estrellas y juegan en Niveles y Pesadilla: sin estrella ni letra de modo.
  // el oro tapa el color de la rareza: la cinta lo dice (tarea 374); los místicos y el mítico la llevan siempre, roja o arcoíris (tarea 835)
  if (c.tiene || PP_COLE.esMistico(id)) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-cinta pp-cm-${c.rar}">${ppEsc(tr(PP_COMP.RAREZAS[c.rar]))}</span>`);
  if (c.tiene && !PP_COLE.esMistico(id)) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-estrellas">${'★'.repeat(c.est)}</span><span class="pp-cm-modo pp-cm-m${c.modo}">${ppAlbInicial(c.modo)}</span>`);
  b.appendChild(ppAlbCartaDibujo(c, id, 70));
  b.insertAdjacentHTML('beforeend', ppAlbCartaNombre(c, id));
  b.onclick = () => { play('select'); alTocar(id); };
  return b;
}
/* ---------- una página ---------- */
// el premio de completarla (o de mejorarlo): monedas, perla, corazones infinitos, ayudas y los compañeros (el marco aún no existe: no se enseña)
function ppAlbPremioHtml(pr) {
  const trozos = [];
  if (pr.monedas) trozos.push(ppMonedasHtml(pr.monedas, 22));
  if (pr.perlas) trozos.push(ppPerlasHtml(pr.perlas, 22));
  if (pr.infinitas || pr.ayudas) trozos.push(ppPremioCandyHtml({ infinitas: pr.infinitas, ayudas: pr.ayudas }, 22));
  for (const id of [...(pr.companero ? [pr.companero] : []), ...(pr.misticos || [])]) trozos.push(`<b>${ppEsc(tr(ppSlimeDe(id).nombre))}</b>`);
  return trozos.join(' + ');
}
// la línea de debajo de la barra: el premio recogido, su mejora (a quien lo cobró con el premio de antes) o lo que da al completarla
function ppAlbPremioLinea(pr, p) {
  if (pr.mejora) return `${tr('Tu premio ha mejorado:')} ${ppAlbPremioHtml(PP_COLE.premioMejora(p.id))}`;
  return pr.cobrada ? tr('Premio recogido') : `${tr('Al completarla:')} ${ppAlbPremioHtml(PP_COLE.premioDe(p.id))}`;
}
function ppAlbPagina(e, p) {
  const pr = PP_COLE.progreso(e, p.id), caja = ppPfEl('div', 'pp-cm-pagina');
  caja.innerHTML = `<h3>${ppEsc(tr(p.nombre))}<span class="pp-cm-cuenta">${pr.tengo} / ${pr.total}</span></h3>
    <div class="pp-cm-barra"><i style="width:${Math.round((pr.tengo * 100) / pr.total)}%"></i></div>
    <p class="pp-cm-premio">${ppAlbPremioLinea(pr, p)}</p>`;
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
// el premio de una página completa (o su mejora): se da con ppDaPremio (monedas, perlas ganadas jugando con su clave para el servidor, corazones infinitos y ayudas),
// una sola vez por página ('pagina:<id>' el primero y 'pagina2:<id>' la mejora); los compañeros ganados (el Panda, los místicos y el mítico) van a la colección
function ppAlbRecoge(pid) {
  const r = PP_COLE.cobraPagina(ppCole(), pid);
  if (!r.ok) { PP_ALB.aviso = ppAlbError(r.error); ppVentanaCompaneros(); return; }
  const { marco, companero, misticos, ...dinero } = r.premio;   // lo que no es dinero no pasa por ppDaPremio
  ppDaPremio(dinero, { motivo: 'pagina', clave: (r.mejora ? 'pagina2:' : 'pagina:') + pid });
  for (const id of r.ganados) SAVE.vistos[id] = true;
  ppColeGuarda(r.ganados.filter(id => PP_COLE.esMistico(id)).reduce(ppColeMete, r.estado));   // los místicos, además, entran solos en su equipo si hay sitio
  PP_MIS.gana(r.ganados.filter(id => PP_COLE.esMistico(id)));   // y empiezan con la barra llena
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
  ppAlbBrilloVisible(t);
  ppBotonVolver(t, () => { PP_ALB.aviso = ''; if (PP_ALB.vigia) PP_ALB.vigia.disconnect(); ppCierra(); }, { tema: 'companeros' });
  t.scrollTop = antes;
}
// el brillo de los dorados (latido y destello) solo en las cartas que se ven: cada uno es una capa animada y, todas a la vez, el móvil
// dejaba cartas a medio pintar al hacer scroll (tarea 833). Sin IntersectionObserver brillan todas, como antes
function ppAlbBrilloVisible(t) {
  if (PP_ALB.vigia) PP_ALB.vigia.disconnect();
  const dorados = t.querySelectorAll('.pp-cm-carta.pp-cm-dorado');
  if (typeof IntersectionObserver !== 'function') { for (const d of dorados) d.classList.add('pp-cm-ve'); return; }
  PP_ALB.vigia = new IntersectionObserver(es => { for (const x of es) x.target.classList.toggle('pp-cm-ve', x.isIntersecting); }, { root: t });
  for (const d of dorados) PP_ALB.vigia.observe(d);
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
// la ficha de uno que falta: su silueta de verdad (o la «?» si no tiene dibujo); la pista de dónde se consigue va debajo (ppVentanaCompanero); si es un
// escondido, además su momento y dónde buscarlo (ADR 199)
function ppAlbFichaFalta(t, id, c) {
  t.append(c.silueta ? ppCompSombra(id, 130) : ppCompMini(id, 130, true), ppPfEl('h2', '', tr('¿Quién será?')));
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
  return ppPfEl('div', 'pp-cm-casilla pp-cm-cerrada', PP_COMP_CANDADO() + (c.tipo === 'siguiente' ? ppMonedasHtml(c.monedas, 18) : ''));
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
