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
  jefe: [{ t: '¡Nivel jefe! El CEO casi nunca falla.' }],
  nimNivel: [{ t: 'Por turnos en una fila. ¡La última pierde!' }],
  monedas: [{ t: '¡Monedas! Las ganas al pasar niveles nuevos.' }],
  diario: [{ t: 'Uno al día, igual para todos. ¡Solo un intento!' }],
  dorado: [{ t: '¡Un nivel dorado! Gánalo hoy y te doy el doble.', camino: true }],
  excursion: [{ t: '¡Manda a un amigo de paseo! Vuelve con un regalo.', encima: true }],
  casita: [{ t: '¡Esta es la casita de tus amigos! Con estrellas ganas muebles.', encima: true }],
  traje: [{ t: '¡Has ganado gorros! Toca un amigo y pónselo.', encima: true, abajo: true }],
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
  mania_candado: [{ t: 'Manía del jefe: no repitas su línea. ¡Cruzarla sí vale!' }],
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
  retosMapa: [{ t: '¡Mira arriba! Cada mundo tiene 3 retos.', camino: true }],
  retos: [{ t: 'Cada reto da monedas. ¡Con los 3, un sello!', encima: true }],
  logros: [{ t: 'Cada medalla da monedas. ¡Cóbralas!', encima: true }],
  pasaporte: [{ t: 'Un sello por mundo. ¡Con los 10, un premio!', encima: true }],
  retosTunel: [{ t: '¡Reto nuevo! Cuenta los pops que cruzan el túnel.', encima: true }],   // Mundo Píxel (tarea 717)
  retosAgujero: [{ t: '¡Reto nuevo! Cuenta los pops que salen por un agujero.', encima: true }],   // Espacio Profundo (tarea 753)
  memoria: [{ t: 'Mira en qué orden se hunden y repítelo.' }],
  relax: [{ t: 'Aquí no se pierde. Haz pop a tu aire.' }],
  pareja: [{ t: 'Un toque cada uno: ¡los toques se comparten!' }],
  crea: [{ t: 'Pinta burbujas con el dedo. ¡Luego pásalo tú!' }],
  creaCohete: [{ t: 'El cohete sube otra vez las hundidas de su fila. ¡Ojo!' }],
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
  // el Pueblo de las Estaciones (región 5, tarea 951): la burbuja gigante y el resto, la primera vez de cada mundo
  w41n1: [{ t: '¡Cuánta nieve! Mira esa bola.' }],
  w42n1: [{ t: '¡Una reina grande! Dale muchas veces.' }],
  w43n1: [{ t: 'Cuando hace pop, salpica alrededor. ¡Úsalo!' }],
  w44n1: [{ t: '¡Todos al carrusel!' }],
  w45n1: [{ t: '¡La hora del té!' }],
  w46n1: [{ t: 'Las conchas solo caen si las tocas.' }],
  w47n1: [{ t: 'Mira bien dónde salpica la gigante.' }],
  w48n1: [{ t: '¡Todo mezclado! Piensa cada toque.' }],
  w49n1: [{ t: 'Empieza por las gigantes.' }],
  w50n1: [{ t: '¡El CEO de las estaciones te espera al final!' }],
  mec_bola: [{ t: '¡Empuja la bola! Toca una flecha.' }],   // tarea 1012: las mecánicas de la región 5
  mec_carrusel: [{ t: '¡El carrusel gira con cada toque!' }],
  mec_tetera: [{ t: 'Haz pop cerca: la tetera se llena.' }],
  r5_gigante: [{ t: '¡Tu compañero salta a la gigante!' }],
  mec_camuflaje: [{ t: '¡Se han colado! Haz pop al lado y salen.' }],   // tarea 744: las mecánicas de la región 6
  mec_orden: [{ t: 'Primero la 1, luego la 2 y luego la 3.' }],
  mec_grua: [{ t: 'Arrastra y cambia. ¡Colócalas a tu gusto!' }],
  mec_muralla: [{ t: 'Enciende las tres antorchas y entra.' }],
  mec_charco: [{ t: '¡Cuidado, resbala! Mira la flecha.' }],
  mec_horda: [{ t: '¡Subes de nivel! Elige tu poder.' }],
  mec_espejo: [{ t: 'Mira las dos islas antes de tocar.' }],
  mec_serpiente: [{ t: '¡Que no te deshaga el trabajo! Dale en la cabeza.' }],
  mec_torre: [{ t: 'Elige bien el sitio de tu torre.' }],
  mec_cartas: [{ t: '¿Regalo o trampa? ¡Gírala!' }],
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
  caminoPixel: [{ t: '¡Este camino tiene secretos! Toca lo que flota.', camino: true }],
  caminoMoneda: [{ t: 'Cada mundo esconde una moneda. ¡Busca las 10!', camino: true }],
  caminoComp: [{ t: 'Tu compañero te espera junto al nivel 7.', camino: true }],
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
// al entrar en un nivel (ppEntraEn) o en su práctica guiada, lo que Lola cuenta del camino (`camino`) se calla, para que el tablero se
// explique desde el principio (tarea 1085). Queda como no visto: vuelve otro día en el camino.
function ppLolaDejaCamino() {
  const sobra = f => !!f && !!f.camino, delCamino = k => PP_TUTO[k].some(sobra);
  PP_LOLA.espera = PP_LOLA.espera.filter(k => !delCamino(k));
  const fuera = [PP_LOLA.actual, ...PP_LOLA.cola].filter(sobra);
  if (!fuera.length) return;
  for (const k in PP_TUTO) if (PP_TUTO[k].some(f => fuera.includes(f))) delete SAVE.tuto[k];
  ppGuarda();
  PP_LOLA.cola = PP_LOLA.cola.filter(f => !sobra(f));
  if (sobra(PP_LOLA.actual)) ppLolaSiguiente();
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
  ppEventoGorroLola(cara);   // en Navidad, con gorro (js/comun/evento/evento-pantalla.js)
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
