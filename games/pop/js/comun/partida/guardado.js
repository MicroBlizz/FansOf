// Fans of Pop · la partida guardada: el récord (salas superadas), las victorias, los slimes vistos, el sonido y, desde la fase 2,
// los corazones, las monedas, los huecos comprados y el récord de estrellas de cada nivel.
// El camino a medias se guarda en `run` (ppGuardaCamino en partida.js) y los tutoriales de Lola ya vistos en `tuto`.
'use strict';
const PP_NUEVA = () => ({ v: 1, record: 0, victorias: 0, partidas: 0, vistos: {}, estrellas: 0, vol: 1, mus: 0.5, ayuda: false, tuto: {}, run: null, pixel: false,
  vidas: 5, vidaT: 0, monedas: 0, huecos: 0, huecosV: 2, mejor: {}, cofres: 0, dentro: false,
  cofreDia: '', cofreHoy: 0,   // los corazones de hoy de la Caja de botín (js/comun/tienda/monedero.js, tarea #236)
  bote: 0, invita: null,   // el bote de corazones de amigos (hasta 20) y, si entraste invitado, hasta qué nivel lo has dicho ({ nivel }) (js/comun/amigos/, tarea 756)
  llenaDia: '', llenaHoy: 0,   // las veces de hoy que se han llenado los corazones con monedas (js/comun/tienda/monedero.js, tarea 699)
  redes: null,   // ¡VISÍTANOS!: { cobradas: { red: true }, salio: red sin cobrar } (js/comun/redes/redes-reglas.js, tarea 953)
  perlas: 0, anuncioDia: '', anunciosHoy: 0,                                                    // fase 3: la moneda de pago y los anuncios del día (js/comun/tienda/tienda.js)
  ayudasDia: null,  // ayudas sin perlas de hoy en la ventanita de comprar (js/comun/tienda/ayudas-dia-reglas.js, tarea 648): { dia, anuncios, monedas: { ayuda: n } }
  duelo: { gan: 0, per: 0, fallo: 0.45, dia: '', hoy: 0 },                                    // el duelo contra el CEO (js/modos/duelo/duelo.js)
  memoria: { record: 0, partidas: 0, dia: '', hoy: 0, records: {}, mundo: 0, dif: 'normal' },   // records: Fácil y Difícil; mundo y dif: lo último elegido (tarea #141)
  crea: null,        // «Crea tu nivel» (tarea 958): { dibujo }, el último tablero pintado
  diario: null,      // el tablero del día de hoy (tarea 963): { dia, g, toques, fin, estrellas, monedas }
  excursion: null,   // las excursiones (tarea 960): { dia, hechas, viajes: [{ id, sitio, vuelve, antes }] } (dos a la vez con la tarjeta, tarea 978)
  casita: null,      // la casita de tus compañeros (tarea 959): { puesto: { hueco: estilo }, vistos: [mueble] }
  traje: null,       // los gorros puestos a tus compañeros (tarea 965): { puesto: { compañero: gorro } }
  relax: { paisaje: 'lago', dia: '', hechos: 0, extra: 0 },   // el modo Relax: paisaje elegido y los tableros de hoy (tareas 964 y 970)
  reto: null,        // el reto del día de hoy (js/modos/memoria/reto-dia.js, tarea 367): { dia, jugados, mejor, subido, cobradas }; null = sin jugar nunca
  // «copiarnos de Candy Crush» (js/comun/tienda/potenciadores.js, ofertas.js y pase.js): ayudas, fallos por nivel, racha, hucha, pase, regalo, compras y bandejas
  ayudas: {}, fallos: {}, racha: 0, hucha: 0, pase: null, regaloDia: '', diasSeguidos: null, infinitas: 0, infinitasProbador: 0, infinitasResto: 0, atasco: 0, atascoDia: '', compras: {}, vistoBienvenida: false, bandeja: 'arcoiris', bandejas: {},
  // infinitasProbador: hasta cuándo valen los corazones infinitos de un código regalo de probador (ms); infinitasResto: los infinitos comprados guardados mientras valen (ms) (js/comun/tienda/probador-reglas.js, tarea 118)
  raidVista: '',     // el lunes de la última raid que abriste: hasta abrirla, el botón del camino lleva punto rojo (js/modos/raid/adaptadores/camino.js)
  raid: null,      // la raid entre todos (js/modos/raid/adaptadores/sucesos.js, tarea 448): { firma de la raid, cofres ya cobrados en ella }
  raidCuentas: {},   // por firma de raid (las 4 últimas): objetos ya descontados del inventario, escalón ya pagado en el Pase y premio final ya cobrado (js/modos/raid/adaptadores/sucesos.js)
  raidAnterior: '',  // el lunes de la raid pasada cuyo premio ya está mirado (cobrado o sin nada que cobrar): no se vuelve a preguntar (js/modos/raid/adaptadores/premio.js)
  raidAnuncios: [],  // anuncios de la raid vistos sin red, por apuntar al volver: { raid, tipo, clave, regalo } (js/modos/raid/adaptadores/anuncio-cola.js, ADR 418)
  carrera: null,     // la carrera de globos (js/comun/carrera/carrera-juego.js): { estado, rivales, tope, fin, ultimos, visto }
  evento: null,      // el Mundo de Nieve (js/comun/evento/evento-juego.js, tarea 857): { estado (de PP_EVENTO), estrellas: { nivel: n }, pendientes, exclusivos, entregados, bienvenida, estreno }
  feria: null,       // la Feria del finde (js/comun/feria/feria-pantalla.js): { estado (de PP_FERIA), bienvenida: id del finde ya saludado, entregados: premios dados solos aún sin contar }
  primeros: 'nueva', estrenos: {},   // primeros pasos (js/comun/pantallas/primeros-pasos-juego.js, tarea #140): 'nueva' desde que existen; lo ya estrenado
  edad: '',          // 'menor' o 'adulto' (nunca el año): la pregunta de js/comun/pantallas/edad-juego.js, tarea #254; '' = aún no se sabe
  cuentaInv: 0,      // la invitación a crear cuenta (js/comun/amigos/cuenta-invitacion-juego.js, tarea #155): 0 sin ver, 1 vista, 2 recordada
  mundos: null,      // los mundos ya presentados (js/comun/mundos/mundo-presenta-juego.js, tarea #272); null = partida de antes: solo el de ahora
  historiaFin: false,   // el final de la Torre del CEO ya contado, de antes de los pisos por región: solo la región 1 (tarea 514)
  historiaFines: [],    // los finales de la Torre ya contados, por número de región (js/comun/mundos/historia-juego.js, tarea 619)
  misticos: null,    // la carga de los místicos y el mítico entre niveles (tarea 835, js/comun/misticos/misticos.js): { carga: { id: victorias } }
  llegada: null,     // los compañeros del jefe del Jardín aún sin enseñar (js/comun/coleccion/llegada-juego.js, tarea 1046)
  cole: null,        // la colección de compañeros (tarea #142, js/comun/coleccion/coleccion-juego.js), creada la primera vez
  pops: null,        // la biblioteca de pops (tarea 708, js/comun/pops/pops-juego.js): { tiene, brillo, reventados, puesta, cofres, vistos }; null = aún sin abrir
  amigosLola: '' });   // el último día (AAAA-MM-DD de España) en que se abrió el regalo de Lola de la pestaña Amigos (tarea #145, js/comun/amigos/pantalla-amigos.js)
const PP_VOL = VOLUMEN.crear({ musicaBase: 0.3 });   // la mezcla de Pop: la música a la mitad suena a 0,15
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = PP_NUEVA();
  if (!s || typeof s !== 'object') return n;
  // 02-11-2026: el equipo pasa de 4 huecos de serie a 3. Quien ya jugaba antes se queda con el 4.º gratis (Daniel): un hueco comprado más
  if (s.huecosV === undefined) { s.huecos = (s.huecos || 0) + 1; s.huecosV = 2; }
  if (s.primeros === undefined) s.primeros = 'vieja';   // 19-11-2026: una partida de antes de los primeros pasos lo ve todo (tarea #140)
  for (const k in n) if (s[k] === undefined) s[k] = n[k];
  return PP_VOL.migra(s);
})();
// si el móvil no deja guardar (sin espacio, o sin almacenamiento), se juega igual, pero Lola lo avisa una vez por sesión (tarea 688)
const ppAvisaSinGuardar = (() => {
  let dado = false;
  return () => { if (dado || typeof ppLolaDice !== 'function') return; dado = true; ppLolaDice(tr('¡Tu móvil está lleno! No puedo guardar tu partida.'), true); };
})();
function ppGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { ppAvisaSinGuardar(); } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
// lo que pide el motor de sonido de core
function sonidoApagado() { return PP_VOL.apagado(SAVE); }
function volGeneral() { return PP_VOL.general(SAVE); }
function volMusica() { return PP_VOL.musica(SAVE); }
function musicUpdate() { /* la música la elige ppMusica (js/comun/dibujo/sonidos.js) */ }
