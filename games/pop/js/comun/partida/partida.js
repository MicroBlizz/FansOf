// Fans of Pop · PARTIDA: el camino por los MUNDOS (js/comun/mundos/niveles.js), nivel a nivel, y el MODO DIFÍCIL de cada mundo ya ganado.
// Entrar en un nivel, el equipo de amigos (slimes) de cada nivel, las estrellas, ganar o perder, el paso de un mundo al siguiente y el
// guardado del camino para seguir otro día. El toque y lo que hacen los amigos en el tablero (combos, premios, saltos) están en
// js/comun/partida/toque.js. Los corazones, las monedas y los cofres están en js/comun/tienda/monedero.js.
// Se puede repetir cualquier nivel ya pasado para sacar más estrellas (los amigos solo se rescatan la primera vez).
// Las pantallas (pantallas.js) y el dibujo (pintar.js) leen de PP_P.
'use strict';
let PP_P = null;
function ppNuevaRuta() {
  if (typeof ppPremiosMundoApunta === 'function') ppPremiosMundoApunta();   // antes de perder el camino: sus premios de perfil quedan (coleccion/perfil-juego.js)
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
// (en una práctica guiada, nadie: ni premios, ni habilidades, ni carga de saltos; js/comun/practicas/practica-juego.js. Tampoco en el jefe
// que es el tutorial del duelo, js/comun/nim/primer-jefe.js)
// Con el equipo aún cerrado (antes del jefe del Jardín) tampoco actúa nadie (tarea 1046)
const ppEquipoNivel = d => (!ppPrimerosVe('equipo') || (d && (d.practica || PP_PRIMER_JEFE.es(d))) ? [] : ppEquipoDe(ppModoDeNivel(d)));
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
  if (!ppHayCorazon() && !PP_PRIMER_JEFE.es(base)) { ppVentanaSinCorazones(); return; }   // el jefe tutorial no cuesta corazón: se entra sin ellos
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
  ppLolaDejaCamino();   // lo que Lola decía del camino no se cuela en el nivel (tarea 1085)
  ppCortCancela();
  d = PP_PRIMER_JEFE.marca(d);   // el primer jefe de fácil sin ganar: el tutorial del duelo (d.guiado)
  PP_P.tipo = d.jefe ? 'jefe' : 'sala';
  PP_P.carga = PP_SALTOS.alEmpezar();   // la barra rosa de los amigos que saltan empieza vacía en cada nivel (tarea 494)
  PP_P.pulsar = PP_PULSAR.alEmpezar();   // nueva dificultad: el estado de cada amigo en este nivel (js/comun/partida/pulsar.js)
  // en PESADILLA los amigos descansan (Daniel, 31-10-2026: «con los ayudantes es muy fácil»): ni pista de Lola, ni saltos, ni toques extra
  const T = PP_P.T = ppNuevoTablero(d, d.lo ? { pista: 0, equipo: ppEquipoNivel(d) } : ppFx(d));
  T.titulo = titulo;
  PP_TRAMOS_PARTIDA.empieza(T);   // el intento de este nivel del camino, para la monitorización (js/comun/partida/tramos-juego.js)
  PP_ZOOM.empieza(T);   // 7x7 o más: el tablero entero y el zoom con los dedos (js/comun/zoom/zoom-tablero.js)
  ppEscEntra(T, d);   // a veces una burbuja brilla y trae un compañero escondido (js/comun/coleccion/escondidos-juego.js)
  PP_PRIMER_JEFE.empieza(T);
  if (d.nim) ppNimEmpieza(T);   // jefe, o nivel difícil fuera de fácil: duelo por turnos contra el rival del mundo (js/comun/nim/nimnivel.js)
  else ppMargenAlEmpezar(T, d);
  ppHabEntraNivel(T, d);   // lo que hacen al empezar los compañeros de Niveles y de Pesadilla (js/habilidades-*.js)
  if (ppPulsarActivo(d)) T.marcas = null;   // con la nueva dificultad, Lola no marca sola ni de más: marca al tocarla
  PP_AYUDA.modo = null;
  const manita = !dif && !d.nim && ((d.mundo === 0 && d.l <= 2) || (!!d.mec && d.l === 1));   // en los dos primeros niveles la manita señala qué tocar
  if (manita) { T.mano = true; T.pista = [...T.sol][0]; }
  ppCortinillaSi(T, d, dif, manita);   // antes de pintar la sala: así ni Lola ni las ayudas se adelantan a la cortinilla
  ppIrA('sala');
  ppFxEntraSala(T);
  ppBarraAyudas();
  if (d.lo && !d.practica && ppHabDescansan()) ppFlota(tr('En Pesadilla tus amigos descansan'), null, 'medio', '#ff8a8a');
  if (T.extra) ppFlota(tr('+{n} toques extra', { n: T.extra }), null, 'medio', '#ff8a2a');
  if (!PP_CORTINILLA.salePara(d)) ppEmpiezaNivel(T, d, dif, manita);
}
const ppTituloNivel = (d, g, dif) => (d.jefe ? tr('¡Nivel jefe!') : tr('Nivel {n}', { n: g + 1 })) + (dif === 2 ? ' · ' + tr('Pesadilla') : dif ? ' · ' + tr('Difícil') : '');
// la racha de victorias y Nubecita dan toques de margen al empezar un nivel de pop-it (js/comun/pase/pase.js, PP_SLIMES); en pesadilla, no
// la racha, nunca por encima del tope de hoy (una partida vieja puede guardar 3 de cuando el tope era 3: tarea #353)
const ppRachaToques = () => Math.min(SAVE.racha || 0, PP_CFG.racha.max);
function ppMargenAlEmpezar(T, d) {
  if (d.practica) return;   // una práctica guiada va con los toques justos de su guion: ni racha ni Nubecita (tarea 1005)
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
  if (d.mec) ppTutorialesMecanica(d);   // primero la bola, el carrusel o la tetera: es lo que hay que entender (mecanicas-partida.js)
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
  if (d.practica) return;   // una práctica guiada trae su propia Lola; estos salen al entrar en el nivel de verdad
  if (d.guiado) { PP_PRIMER_JEFE.tutoriales(PP_P.T); return; }   // el jefe tutorial: solo sus frases
  ppPulsarGrande(d);   // tarea 699
  const regla = d.nim && d.nim.regla;   // duelos nuevos (nim/duelo-cruz.js): su regla y la barra; el truco de las filas, solo en filas
  if (d.nim && d.nim.mania && d.nim.mania !== 'nada') ppTutorial('mania_' + d.nim.mania);   // la manía del jefe va primero (tarea 152)
  if (d.nim && d.nim.diagonal) ppTutorial('diagonal');
  if (regla === 'tramo') ppTutorial('dueloTramo'); else if (regla === 'cruz') ppTutorial('dueloCruz');
  if (d.nim && (!regla || regla === 'filas')) { ppTutorial('nimNivel'); ppTutorial('trucoNim'); }   // su texto es el de las filas
  if (regla) ppTutorial('dueloBarra');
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
  PP_DORADO.alGanar(T);   // el nivel dorado sorpresa: el doble (js/comun/camino/dorado-juego.js, tarea 966)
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
  if (typeof ppPremiosMundoApunta === 'function') ppPremiosMundoApunta();   // fondo, título y marco de perfil de los mundos de la región 6 (js/comun/coleccion/perfil-juego.js)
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
function ppOtraVez() { const d = PP_P.T && PP_P.T.d; ppCierra(); if (d && d.evento) ppEventoEntra(d.l, d.modo); else if (d) ppEntra(d.g, d.dif); else ppEntra(); }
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
