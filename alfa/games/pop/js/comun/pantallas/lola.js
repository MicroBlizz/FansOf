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
  zoom: [{ t: 'Tablero grande: dos dedos lo acercan y uno lo mueve.' }],   // tarea 571: tableros de 7x7 o más
  modoPesadilla: [{ t: '¡Pesadilla! Tocar hunde, pero también levanta.' }],
  modoDificil: [{ t: 'Modo difícil: menos toques y el doble de monedas.' }],
  duelo: [{ t: 'Por turnos, pop en una fila. ¡Pierde quien haga la última!' }],
  // los duelos nuevos (tarea 486, js/comun/nim/duelo-cruz.js): la regla de cada jefe y la barra de estrellas, la primera vez
  dueloTramo: [{ t: '¡Jefe! Desliza por burbujas seguidas, en fila o columna.' }],
  dueloCruz: [{ t: '¡Jefe final! Pop en las que quieras de una fila o columna.' }],
  dueloBarra: [{ t: 'La barra de estrellas baja en tu turno. ¡No tardes!' }],
  // los jefes del Valle Arcoíris (tarea 152, Pepins 04-12-2026): la diagonal la primera vez y la manía de cada jefe (js/comun/nim/duelo-manias.js)
  diagonal: [{ t: '¡En el Valle también vale en diagonal!' }],
  mania_tope3: [{ t: 'Manía del jefe: como mucho 3 por turno.' }],
  mania_minimo2: [{ t: 'Manía del jefe: 2 o más por turno, si quedan.' }],
  mania_candado: [{ t: 'Manía del jefe: no vale la línea que usó el otro.' }],
  mania_dorada: [{ t: 'Quien haga pop en la dorada repite turno.' }],
  mania_dosfilas: [{ t: 'Manía del jefe: puedes jugar en dos líneas.' }],
  mania_duras: [{ t: 'Las de nata del jefe aguantan un pop.' }],
  mania_rebrote: [{ t: 'Ojo: tras tu turno brota una burbuja.' }],
  mania_alreves: [{ t: '¡Al revés! Hoy gana quien haga la última.' }],
  // los retos del mundo y el pasaporte (tarea 152, A12; Pepins, 04-12-2026: «que Lola explique todo fácil siempre»; js/comun/retos/retos-vista.js)
  retosMapa: [{ t: '¡Mira arriba! Cada mundo tiene 3 retos.' }],
  retos: [{ t: 'Cada reto da monedas. ¡Con los 3, un sello!', encima: true }],
  pasaporte: [{ t: 'Un sello por mundo. ¡Con los 10, un premio!', encima: true }],
  retosTunel: [{ t: '¡Reto nuevo! Cuenta los pops que cruzan el túnel.', encima: true }],   // Mundo Píxel (tarea 717)
  retosAgujero: [{ t: '¡Reto nuevo! Cuenta los pops que salen por un agujero.', encima: true }],   // Espacio Profundo (tarea 753)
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
  // el Mundo Píxel (región 3, tarea 614; frases de docs/pop/region-3/reglas.md): el túnel y la moneda, la primera vez de cada mundo
  w21n1: [{ t: 'Esta fila no tiene bordes: sale y entra por el otro lado.' }],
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
  w31n1: [{ t: '¡Un planeta! Tócalo, o toca su hueco, y su anillo hace pop.' }],   // «su hueco»: el planeta fantasma (tarea 804)
  w32n1: [{ t: 'Más planetas. Busca dónde pillan más burbujas.' }],
  w33n1: [{ t: 'Ojo: algunas aguantan tres golpes.' }],
  w34n1: [{ t: '¡Agujeros gemelos! Lo que entra por uno sale por el otro.' }],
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
  pes_ocho: [{ t: '¡Aspa y cruz a la vez! Cambian las 8 de alrededor.', toque: true }],
  // alrededor del tablero (tarea 724, js/comun/dibujo/tablero-vida.js): las cositas y el compañero en todos los mundos; la tubería, en los píxel
  cositas: [{ t: '¡Toca las cositas del fondo! A veces dan monedas.' }],
  pixelTubo: [{ t: 'Mira las tuberías: lo que entra por una, sale por la otra.' }],
  // los escondidos de Duelos y Pesadilla del Mundo Píxel (tarea 723): la primera vez que entras con uno en el equipo (ppTutorialesEquipoR3, js/comun/mundos/habilidades-niveles.js)
  r3_teletransporte: [{ t: 'Con su botón, pasas una burbuja a otra fila.' }],
  r3_lag: [{ t: 'Con su botón, el rival hará pop en 2 o más.' }],
  r3_encoger: [{ t: 'Con su botón, las filas largas pierden una burbuja.' }],
  r3_doblefila: [{ t: 'Con su botón, este turno juegas en dos filas.' }],
  r3_pausa: [{ t: 'Con su botón, la barra de estrellas se para un turno.' }],
  r3_fotosol: [{ t: 'Con su botón, ves la solución dos segundos.' }],
  r3_arranque: [{ t: 'Los toques buenos de la primera fila te salen gratis.' }],
  r3_guardar: [{ t: 'Pulsa su botón para guardar y otra vez para volver.' }],
  r3_filasverdes: [{ t: 'Las filas verdes ya no necesitan ningún toque.' }],
  r3_calorfrio: [{ t: 'Su barrita sube si vas bien y baja si no.' }],
  companeroAnima: [{ t: 'Tu compañero te da pistas. ¡Tócalo!' }],
  // el camino con vida del Mundo Píxel (tareas 718 a 721, js/comun/camino/camino-vida.js): al abrir un camino píxel la primera vez, al ver la moneda escondida o el compañero, y el premio de las 10 monedas
  caminoPixel: [{ t: '¡Este camino tiene secretos! Toca lo que flota.' }],
  caminoMoneda: [{ t: 'Cada mundo esconde una moneda. ¡Busca las 10!' }],
  caminoComp: [{ t: 'Tu compañero te espera junto al nivel 7.' }],
  monedasPixel: [{ t: '¡Tienes las 10 monedas escondidas! Toma 100 monedas.' }],
  ayudas: [{ t: 'Abajo tienes ayudas. ¡No gastan toques!' }],
  ayudasDuelo: [{ t: 'Deshacer vuelve atrás. La lupa te da la jugada buena.' }],
  arcoiris: [{ t: '¡Hay un amigo en la burbuja arcoíris! Tócala antes que las demás.' }],   // tarea #354: dice que lleva un compañero dentro; tarea 420: «antes que las demás»
  escondidos: [{ t: 'Hay más compañeros escondidos en burbujas arcoíris.', encima: true }],   // el primer rescate (Jardín 3), tarea #354
  trucoNim: [{ t: 'Truco: deja al rival filas iguales, por parejas.' }],
  despedidos: [{ t: 'En pesadilla tus amigos no ayudan. ¡Solo tú!' }],
  tienda: [{ t: 'Las perlas cuestan dinero de verdad. Si eres menor, pide permiso.', encima: true, bloquea: true }],   // precios honestos (tarea #177): este sí se lee antes de tocar
  sinCorazones: [{ t: 'Vuelve un corazón cada 30 minutos. ¡O llénalos aquí!', encima: true }],
  bote: [{ t: 'Los corazones de amigos van al bote, para cuando te quedes sin.', encima: true }],   // tarea 756
  invitar: [{ t: '¡Trae a tus amigos! En el nivel 10, premio para los dos.', encima: true }],   // tarea 756
  sinAmarillos: [{ t: 'Los amarillos vuelven cada 10 minutos. ¡O llénalos aquí!', encima: true }],   // tarea 699
  saltosGrande: [{ t: 'Tablero grande: tus amigos tardan más en saltar.' }],   // tarea 699
  amarillos: [{ t: 'Cada nivel gasta un amarillo. ¡Te regalo 2 horas infinitas!' }],   // tarea 699
  llenarDia: [{ t: 'Con monedas solo se llenan una vez al día. ¡Mañana otra vez!', encima: true }],   // tarea 699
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
  // las reglas 2 de la raid (tarea 626): cada cosa nueva la primera vez (js/modos/raid/aplicacion/consejos.js y adaptadores/sorpresa-vista.js)
  raidDeposito: [{ t: 'Caben 100 toques y se llenan en una hora. ¡Juega sin prisa!' }],
  raidCaramelo: [{ t: 'El caramelo es duro: necesita 3 pops.' }],
  raidPinchos: [{ t: '¡Pinchos! Con el dedo cuestan 2 toques. Con una ayuda, nada.' }],
  raidCristal: [{ t: 'El cristal no se rompe con ayudas. Solo con tu dedo.' }],
  raidSorpresa: [{ t: '¡Una burbuja sorpresa! Siempre trae un regalito.' }],     // al cerrar la ventana de su premio
  raidHielo: [{ t: 'El hielo solo se rompe si lo tocas a él.' }],                // reglas 3 (tarea 656): la primera vez que se ve cada cosa
  raidBurbujeante: [{ t: '¡Perlas del mar! Hacen pop en todo su alrededor.' }],
  raidPetalo: [{ t: '¡Un pétalo! Hace pop hacia arriba y hacia abajo.' }],
  raidMolinillo: [{ t: '¡Un molinillo! Hace pop en diagonal.' }],
  raidCohete: [{ t: '¡Un cohete! Despega hacia los lados.' }],
  raidConcha: [{ t: '¡Una concha! Tiene una perlita: te da 1 toque.' }],
  // la carrera de globos (tarea 125; Pepins: «Lola lo explica todo»), al abrir su ventana la primera vez (js/comun/carrera/carrera-vista.js); lo demás lo narra dentro (carrera-narra.js)
  carrera: [{ t: '¡Carrera de globos! Gana niveles: los 5 primeros ganan premio.', encima: true }],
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
  $pp('#pp-lola-vale').textContent = tr(f.vale || '¡VALE!'); $pp('#pp-lola-vale').hidden = !!f.toque;   // vale: otro botón (¡Estrenar!, tarea 729)
  $pp('#pp-lola-vale').classList.toggle('pp-lola-rosa', !!f.vale);   // ese otro botón, rosa (Pepins 09-12-2026)
  // los estrenos traen regalo: no se saltan. luego: en vez de «Saltar», un botón que solo cierra este globo (tarea 729)
  const saltar = $pp('#pp-lola-saltar'); saltar.textContent = tr(f.luego || 'Saltar'); saltar.hidden = !!f.ya && !f.luego;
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
