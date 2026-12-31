// Fans Of · paquete paquetes/portada-6.js (construir, ADR 276): 6 archivos; la tabla de líneas va en paquetes/portada-6.js.lineas.json
// Fans Of · web · las REGLAS del asistente CrazyBunny (tarea 659): qué saludo toca por la hora, qué fiesta es hoy, qué curiosidad sale,
// cuántos toques rápidos llevas, qué palabra secreta has escrito y qué secretos se desbloquean al visitar o al descubrir.
// Puro: sin pantalla, reloj, azar ni almacenamiento (la hora, la fecha y el azar se le pasan). Lo usa asistente.js; se prueba con node:test.
'use strict';
const ASISTENTE_REGLAS = (() => {
  const TOTAL = 30;                 // secretos que hay (ASISTENTE_FRASES.SECRETOS)
  const COLECCIONISTA = 15;         // con estos secretos el dron se vuelve dorado
  const GUIAS = 8;                  // guías de AYÚDAME (asistente-guias.js)
  const RAPIDO_MS = 650;            // dos toques más separados que esto ya no cuentan como seguidos
  const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  const PALABRAS = { microblizz: 'microblizz', zanahoria: 'zanahoria', lola: 'lola' };

  /** La franja del saludo según la hora (0-23): 6-13 días, 14-20 tardes, el resto noches. */
  const franja = hora => (hora >= 6 && hora < 14 ? 'dias' : hora >= 14 && hora < 21 ? 'tardes' : 'noches');

  /** La fiesta de hoy (mes 1-12, día 1-31) o null. */
  function fiesta(mes, dia) {
    if (mes === 10 && dia === 31) return 'halloween';
    if (mes === 12 && dia >= 24 && dia <= 26) return 'navidad';
    if (mes === 12 && dia === 28) return 'inocentes';
    if ((mes === 12 && dia === 31) || (mes === 1 && dia === 1)) return 'anonuevo';
    if (mes === 2 && dia === 14) return 'sanvalentin';
    return null;
  }

  /** El estado guardado, siempre válido aunque venga roto o de una versión vieja. */
  function limpia(e) {
    const lista = (v, max) => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string'))].slice(-max) : []);
    const o = e && typeof e === 'object' ? e : {};
    return {
      secretos: lista(o.secretos, TOTAL), dias: lista(o.dias, 10), guias: lista(o.guias, GUIAS),
      hoy: typeof o.hoy === 'string' ? o.hoy : '', vecesHoy: Number.isInteger(o.vecesHoy) && o.vecesHoy > 0 ? o.vecesHoy : 0,
      voz: o.voz !== false, esquina: o.esquina === true,
    };
  }

  /** Apunta un secreto. Devuelve el estado nuevo y la lista de secretos que acaban de salir (el pedido y los premios que trae). */
  function descubre(estado, id) {
    if (estado.secretos.includes(id)) return { estado, nuevos: [] };
    const secretos = [...estado.secretos, id], nuevos = [id];
    if (secretos.length >= COLECCIONISTA && !secretos.includes('coleccionista')) { secretos.push('coleccionista'); nuevos.push('coleccionista'); }
    if (secretos.length === TOTAL - 1 && !secretos.includes('maestro')) { secretos.push('maestro'); nuevos.push('maestro'); }
    return { estado: { ...estado, secretos }, nuevos };
  }

  /** Abrir el holograma el día `dia` ('2026-12-06'): cuenta las veces de hoy y los días distintos; dice qué secreto toca. */
  function abre(estado, dia) {
    const vecesHoy = estado.hoy === dia ? estado.vecesHoy + 1 : 1;
    const dias = estado.dias.includes(dia) ? estado.dias : [...estado.dias, dia].slice(-10);
    const secretos = [];
    if (vecesHoy === 3) secretos.push('otravez');
    if (dias.length >= 5) secretos.push('madriguera');
    return { estado: { ...estado, hoy: dia, vecesHoy, dias }, secretos, volvio: estado.dias.length > 0 && !estado.dias.includes(dia) };
  }

  /** Un toque más a CrazyBunny en el momento `ms`: devuelve los toques seguidos y cuántos van. */
  function toque(tiempos, ms) {
    const ultimo = tiempos[tiempos.length - 1];
    const lista = ultimo !== undefined && ms - ultimo <= RAPIDO_MS ? [...tiempos, ms] : [ms];
    return { tiempos: lista, seguidos: lista.length };
  }
  /** Qué secreto dan los toques seguidos: 5 marea, 10 es ¡CAOS! */
  const secretoDeToques = n => (n === 5 ? 'mareo' : n === 10 ? 'caos' : null);

  /** Una tecla más (su `key` del navegador): guarda las últimas y dice si se ha completado un código o una palabra. */
  function tecla(teclas, key) {
    const k = String(key || '').toLowerCase();
    const lista = [...teclas, k].slice(-12);
    if (KONAMI.every((x, i) => lista[lista.length - KONAMI.length + i] === x)) return { teclas: [], secreto: 'retro' };
    const escrito = lista.filter(x => x.length === 1).join('');
    for (const p of Object.keys(PALABRAS)) if (escrito.endsWith(p)) return { teclas: [], secreto: PALABRAS[p] };
    return { teclas: lista, secreto: null };
  }

  /** El siguiente de `n` elementos sin repetir los ya `vistos` (índices); con todos vistos vuelve a empezar. `azar` en [0, 1). */
  function siguiente(n, vistos, azar) {
    const libres = [...Array(n).keys()].filter(i => !vistos.includes(i));
    const de = libres.length ? libres : [...Array(n).keys()];
    const i = de[Math.min(de.length - 1, Math.floor(azar * de.length))];
    return { i, vistos: libres.length ? [...vistos, i] : [i] };
  }
  /** Las curiosidades que puede contar: las de siempre y, solo en la copia de pruebas (`enAlfa`), también las de los juegos que aún no se han publicado. */
  const curiosidades = (normales, deAlfa, enAlfa) => (enAlfa ? [...normales, ...deAlfa] : normales);

  /** Apunta una guía hecha; con las 8, el secreto «alumno». */
  function guiaHecha(estado, id) {
    const guias = estado.guias.includes(id) ? estado.guias : [...estado.guias, id];
    return { estado: { ...estado, guias }, secreto: guias.length >= GUIAS ? 'alumno' : null };
  }

  /** Qué secreto cuenta al abrir (la hora del bug, la fiesta sin encontrar o el de la visita: por ese orden) y cuáles se apuntan sin decirlos. */
  function alAbrir({ hora, fiesta, secretos, deVisita }) {
    const cola = [];
    if (hora === 3) cola.push('bug');
    if (fiesta && !secretos.includes(fiesta)) cola.push(fiesta);
    for (const id of deVisita) if (!secretos.includes(id)) cola.push(id);
    return { dice: cola[0] || null, apunta: cola.slice(1) };
  }
  const PLANTON_MS = 4000, PLANTONES = 5;
  /** Cerrar tras `ms` abierto: cuenta los cierres rápidos seguidos; al quinto, el secreto «plantón» (y vuelve a cero). */
  function cierre(plantones, ms) {
    const n = ms < PLANTON_MS ? plantones + 1 : 0;
    return n >= PLANTONES ? { plantones: 0, secreto: 'planton' } : { plantones: n, secreto: null };
  }

  return { TOTAL, COLECCIONISTA, GUIAS, alAbrir, cierre, franja, fiesta, limpia, descubre, abre, toque, secretoDeToques, tecla, siguiente, curiosidades, guiaHecha };
})();
if (typeof module !== 'undefined') module.exports = ASISTENTE_REGLAS;

;
// Fans Of · web · las FRASES del asistente CrazyBunny (tarea 659), en español (el inglés, en asistente/en.js).
// Las CURIOSIDADES solo dicen lo que ya pone la web (Lore y las fichas de los juegos): nada inventado. Si cambia una ficha, se cambia aquí.
// Los SECRETOS son 30 (ASISTENTE_REGLAS.TOTAL): id, nombre que se enseña al descubrirlo y lo que dice. Lista y cómo se encuentran: docs/guia/web/asistente.md
'use strict';
const ASISTENTE_FRASES = (() => {
  const SALUDOS = {
    dias: ['¡Buenos días! Soy CrazyBunny. ¿Te ayudo?', '¡Buenos días! Hoy huele a caos.', '¡Buenos días! Microblizz aún duerme: aprovecha.'],
    tardes: ['¡Buenas tardes! Soy CrazyBunny. ¿Qué te apetece?', '¡Buenas tardes! ¿Una partidita?', '¡Buenas tardes! Tengo la zanahoria lista.'],
    noches: ['¡Buenas noches! ¿Tú tampoco duermes?', '¡Buenas noches! Las mejores partidas son de noche.', '¡Buenas noches! Baja el brillo, que me deslumbras.'],
  };
  const VUELVES = '¡Has vuelto! Te estaba esperando.';
  const PRESENTA = 'Soy CrazyBunny. Pregúntame lo que quieras.';

  // { t: texto, n: true si lleva el número de juegos {n} }
  const CURIOSIDADES = [
    'Microblizz, una empresa millonaria, compró el estudio que hacía tus juegos favoritos. No para mejorarlos: para recortar y cerrarlos.',
    'Yo soy el líder de los Animales Locos. Salgo en casi todos los juegos.',
    'Salí de La Madriguera con mi zanahoria y empecé la rebelión.',
    'Lola trabajaba en el estudio hasta que Microblizz la echó. Ahora te enseña a jugar y lleva la tienda.',
    'El CEO de Microblizz vive en lo alto de su torre, rodeado de monedas y de diapositivas.',
    'SurvivalBot es el robot de los despidos: reparte cartas de despido y congela a tus unidades.',
    'Los Becarios son los robots más pequeños de Microblizz. Salen en grupo y siempre llevan su taza de café.',
    'La PayStation de Phony ni siquiera tiene lector de discos. Te cobran hasta por cruzar un puente.',
    'IAhorro copia el trabajo de los creadores, pero sus clones siempre le salen grises y a medias.',
    'En mi pandilla hay ardillas, un castor con dinamita, una zorra invisible y una vaca dentro de un robot.',
    'Fans of Rumble es el original: sacas cartas, cruzas el río y tiras la sede de Microblizz.',
    'Fans of TD tiene una campaña de 12 mundos y modo VS.',
    'En Fans of Karts eliges a uno de los seis líderes y corres 16 pistas en 4 mundos.',
    'En Fans of Swipe subo los 15 pisos de la Torre de Microblizz deslizando cartas.',
    'En Fans of Merge plantas brotes en mi pradera y los juntas hasta el palacio flotante.',
    'En Fans of Pop los amigos de Fans Of se han quedado atrapados en burbujas. Lola te enseña a jugar.',
    'En Fans of Roguelite cruzo 3 mundos de 40 días, emitidos en directo con su chat.',
    'En Fans of Recruit todo el pixel art está dibujado con código.',
    'En Fans of Spy cada misión te pone nota, de la C a la S.',
    'En Fans of Vikings plantamos zanahorias en una aldea vikinga que sigue trabajando aunque cierres el juego.',
    { t: 'Ahora mismo hay {n} juegos en la biblioteca.', n: true },
    'Lo que votáis decide en qué juegos nos centramos.',
    'Fans Of lo hacen Arkioner y Pepins.',
    'Mi holograma es el rey conejo de Fans of Pop pasado a píxeles, dibujado con código.',
  ];
  // Solo en la copia de pruebas (alfa): juegos que aún no salen en la web de verdad (Daniel, 06-12). Al publicar uno, su frase pasa a CURIOSIDADES.
  const CURIOSIDADES_ALFA = [
    '¡Psst! Hay juego nuevo solo para probadores: Fans of Armada. Naves por turnos, y los dos bandos se mueven a la vez.',
    'En Fans of Armada cada torre dispara sola si tiene al enemigo en su arco. Energía contra escudos, cinética contra blindaje y explosiva contra casco.',
  ];

  const TOQUES = ['¡Eh, que soy un holograma, no un botón!', '¡Cosquillas no!', '¿Me tocas o me pruebas?', 'Cuidado, que se me mueve la señal.',
    '¡CAOS! Perdón, me sale solo.', 'Esta zanahoria no se comparte.', 'Si Microblizz me ve, me despide.', 'Toca otra vez y verás…'];
  const DESPEDIDAS = ['¡Nos vemos! Me vuelvo al dron.', 'Si me necesitas, toca el dron.', 'Voy a recargar la batería. ¡Hasta luego!', 'Corto y cierro.'];

  const JUEGO = 'Prueba {juego}. {texto}';
  const SIN_JUEGOS = 'Ahora no veo los juegos. Baja a la biblioteca y elige el que más te guste.';
  const AYUDA = '¿Con qué te ayudo?';
  const NO_ESTA = 'Eso no lo veo en esta pantalla. Prueba con otra cosa.';
  const NAM = '¡Ñam!';
  const SECRETO = 'Secreto encontrado: {nombre}';

  const SECRETOS = [
    { id: 'mareo', nombre: 'Mareo', frase: '¡Para, para, que me mareas! Veo tres drones…' },
    { id: 'caos', nombre: '¡CAOS!', frase: '¡CAAAOS!' },
    { id: 'mordisco', nombre: 'Mordisco', frase: 'Tranquilo, tengo más.' },
    { id: 'corona', nombre: 'La corona', frase: 'Esto no lo has visto.' },
    { id: 'oreja', nombre: 'Orejas', frase: '¡Eh, que oigo!' },
    { id: 'cosquillas', nombre: 'Cosquillas', frase: '¡Jajaja! ¡Ahí no, ahí no!' },
    { id: 'foto', nombre: 'Foto del dron', frase: 'Foto para el álbum de Microblizz… ¡es broma!' },
    { id: 'escaneo', nombre: 'Escaneo', frase: 'Escaneo completo: {n} juegos detectados.' },
    { id: 'dormido', nombre: 'Dormido', frase: '¡No estaba dormido! Estaba pensando.' },
    { id: 'agitar', nombre: 'Interferencias', frase: '¡Que me desconfiguras!' },
    { id: 'bug', nombre: 'La hora del bug', frase: 'Es la hora del bug. Aquí no ha pasado nada.' },
    { id: 'halloween', nombre: 'Halloween', frase: '¡Truco o zanahoria!' },
    { id: 'navidad', nombre: 'Navidad', frase: '¡Feliz Navidad! Este año pido que cierren Microblizz.' },
    { id: 'anonuevo', nombre: 'Año nuevo', frase: '¡Feliz año del caos!' },
    { id: 'inocentes', nombre: 'Inocentes', frase: '¿Sabías que Microblizz regala juegos? ¡Inocente! Esa me la he inventado. Hoy toca.' },
    { id: 'sanvalentin', nombre: 'San Valentín', frase: 'Te quiero más que a mi zanahoria. Casi.' },
    { id: 'otravez', nombre: 'Otra vez tú', frase: '¿Otra vez tú? Me caes bien.' },
    { id: 'madriguera', nombre: 'De La Madriguera', frase: 'Cinco días viniendo. Ya eres de La Madriguera.' },
    { id: 'sabio', nombre: 'Sabio', frase: 'Ya sabes más que Lola. No se lo digas.' },
    { id: 'indeciso', nombre: 'Indeciso', frase: '¿No te decides? Lo echo a suertes.' },
    { id: 'alumno', nombre: 'Alumno', frase: 'Ya te lo sabes todo. ¿Me sustituyes?' },
    { id: 'planton', nombre: 'Plantón', frase: 'Vale, vale, ya me voy…' },
    { id: 'retro', nombre: 'Modo retro', frase: '¡Modo 8 bits activado!' },
    { id: 'microblizz', nombre: 'Palabra prohibida', frase: '¡Esa palabra aquí no!' },
    { id: 'zanahoria', nombre: 'Zanahoria gigante', frase: '¿Alguien ha dicho zanahoria?' },
    { id: 'lola', nombre: 'Lola', frase: 'Lola dice que dejes de escribir y te pongas a jugar.' },
    { id: 'fondo', nombre: 'Hasta el fondo', frase: '¿Buscas algo aquí abajo? Solo hay papeles legales.' },
    { id: 'bilingue', nombre: 'Bilingüe', frase: 'Hello! I speak English too.', fraseEn: '¡Hola! También hablo español.' },
    { id: 'coleccionista', nombre: 'Coleccionista', frase: 'Quince secretos. Mi dron se ha puesto dorado de la emoción.' },
    { id: 'maestro', nombre: 'Maestro del caos', frase: 'Lo has encontrado todo. Microblizz tiembla.' },
  ];

  const BOTONES = { algo: 'CUÉNTAME ALGO', juego: '¿A QUÉ JUEGO?', ayuda: 'AYÚDAME', jugar: 'JUGAR', volver: 'VOLVER', siguiente: 'SIGUIENTE', fin: 'ENTENDIDO', esquina: 'A LA ESQUINA' };
  const ROTULOS = { abrir: 'Ayuda de nuestro asistente', cerrar: 'Cerrar', vozSi: 'Quitar la voz', vozNo: 'Poner la voz', contador: 'Secretos: {n} de {total}' };

  // En la esquina: lo que dice al irse allí y al despertar de nuevo en la página
  const ESQUINA = 'Me quedo en esta esquina. Si me necesitas, tócame.';
  const ESQUINA_HOLA = 'Sigo aquí, en mi esquina. Tócame si me necesitas.';

  return { ESQUINA, ESQUINA_HOLA, SALUDOS, VUELVES, PRESENTA, CURIOSIDADES, CURIOSIDADES_ALFA, TOQUES, DESPEDIDAS, JUEGO, SIN_JUEGOS, AYUDA, NO_ESTA, NAM, SECRETO, SECRETOS, BOTONES, ROTULOS };
})();
if (typeof module !== 'undefined') module.exports = ASISTENTE_FRASES;

;
// Fans Of · web · las GUÍAS de AYÚDAME del asistente CrazyBunny (tarea 659): el dron lleva a CrazyBunny hasta cada sitio y lo explica.
// Cada paso dice dónde mirar (selectores por orden: vale el primero que se vea en la pantalla; así sirve en el móvil y en el ordenador)
// y qué dice. Todo lo que cuenta sale de cómo funciona la web hoy (biblioteca/cuenta-web.js, portada-catalogo.js, menu.js): si cambia, se cambia aquí.
'use strict';
const ASISTENTE_GUIAS = [
  { id: 'cuenta', titulo: 'Hacerte una cuenta', pasos: [
    { donde: ['#m-cuenta'], texto: 'Para hacerte una cuenta, toca ENTRAR. Sin contraseña: con Google o con un enlace a tu email.' },
    { donde: ['#m-cuenta'], texto: 'Sin cuenta puedes mirarlo todo. Con cuenta guardas tus favoritos en la nube y puedes votar.' },
  ] },
  { id: 'cara', titulo: 'Elegir tu cara', pasos: [
    { donde: ['#m-cuenta'], texto: 'Entra en tu cuenta desde aquí. Dentro, en MI CUENTA, eliges tu cara.' },
    { donde: ['#m-cuenta'], texto: 'Hay caras de muchos juegos, ordenadas por juego. ¡Yo también salgo!' },
  ] },
  { id: 'buscar', titulo: 'Encontrar un juego', pasos: [
    { donde: ['#pn-busca', '#biblioteca'], texto: 'Escribe aquí el nombre de un juego o una etiqueta.' },
    { donde: ['#pn-etiquetas', '#biblioteca'], texto: 'O toca una etiqueta, como Pixel art o Cartas.' },
    { donde: ['#pn-ordenar', '#biblioteca'], texto: 'Aquí los ordenas: los nuevos, por nombre, los más votados o tus favoritos.' },
  ] },
  { id: 'votar', titulo: 'Votar', pasos: [
    { donde: ['nav.pn-barra a[data-pn="votar"]', '#catalogo', '#biblioteca'], texto: 'Lo que votáis decide en qué juegos nos centramos.' },
    { donde: ['#pn-rejilla [data-accion="votar"]', '#catalogo', '#biblioteca'], texto: 'Vota SÍ o NO en cada juego. Para votar hace falta cuenta.' },
  ] },
  { id: 'guardar', titulo: 'Guardar un juego', pasos: [
    { donde: ['#pn-rejilla .pn-marca', '#catalogo', '#biblioteca'], texto: 'Toca el marcapáginas de un juego para guardarlo. Sin cuenta se guarda en este navegador.' },
  ] },
  { id: 'novedades', titulo: 'Ver las novedades', pasos: [
    { donde: ['nav.pn-barra a[data-pn="novedades"]', '#pn-fila-novedades'], texto: 'Aquí ves lo último que hemos cambiado en cada juego.' },
  ] },
  { id: 'lore', titulo: 'La historia', pasos: [
    { donde: ['nav.pn-barra [data-pn="mas"]', 'nav.menu a[href$="lore/"]'], texto: 'Aquí te cuento quién es quién y por qué Microblizz nos quiere cerrar.' },
  ] },
  { id: 'idioma', titulo: 'Cambiar el idioma', pasos: [
    { donde: ['nav.menu .idiomas', 'nav.pn-barra [data-pn="mas"]'], texto: 'Aquí cambias el idioma. Auto usa el de tu dispositivo.' },
  ] },
];
if (typeof module !== 'undefined') module.exports = ASISTENTE_GUIAS;

;
// Fans Of · web · el DIBUJO del asistente (tarea 659): CrazyBunny en holograma y el dron que lo proyecta.
// CrazyBunny es el rey conejo de Fans of Pop en pixel art, dibujado con código, con su cara por piezas (ojos y boca cambian). Los adornos, la zanahoria y el dron, en SVG con código. El dron copia el aspecto del dron de las mascotas de Rouflage (mascotas-vivas4.js) y lleva debajo
// la lente que enciende el haz. Solo devuelve texto HTML y SVG: la pantalla (asistente.js) lo mete en la página y lo mueve con CSS.
'use strict';
const ASISTENTE_DIBUJO = (() => {
  const OL = '#20102c';   // el contorno de todos los dibujos de Fans Of (core/js/sistema/utiles.js)
  const camino = (d, color, lw = 2.2, extra = '') => `<path d="${d}" fill="${color}"${lw ? ` stroke="${OL}" stroke-width="${lw}" stroke-linejoin="round"` : ''}${extra}/>`;

  const zanahoriaPiezas = () =>
    camino('M-1 -27 Q-8 -39 -3 -41 Q0 -33 1 -28 Z', '#5cc23a', 1.5) + camino('M1 -27 Q7 -37 3 -40 Q-1 -33 -1 -28 Z', '#47a82f', 1.5)
    + camino('M-6.5 -26 Q0 -30 6.5 -26 L1.3 2 Q0 4 -1.3 2 Z', '#ff8a1f')
    + '<path d="M-4.5 -18 L-1 -17.2 M1 -11 L3.4 -11.6 M-3 -5 L-0.6 -4.6" stroke="#c45a12" stroke-width="1.2"/>';

  // CrazyBunny en pixel art: el rey conejo de Fans of Pop (games/pop/img-liso/sl-reyconejo.png) pasado a píxeles en tonos de holograma
  // y puesto de frente: la mitad izquierda repetida en espejo, con la zanahoria del original a la derecha (Daniel, 06-12). Cada letra es un píxel: # línea oscura, m tono medio, c claro, W blanco; el punto es vacío. La cara va aparte, por piezas.
  const COLOR = { '#': '#083a48', m: '#2fa9bf', c: '#6fdcef', W: '#b4fbff' };
  const PIXELES = [
    '............####..............####............',
    '...........######............######...........',
    '..........##cccc##..........##cccc##..........',
    '.........##cWWWWc##........##cWWWWc##.........',
    '........##mWWWWWWm##......##mWWWWWWm##........',
    '........##cWWcccWW##..##..##WWcccWWc##........',
    '........##WWWcccWWm#.####.#mWWcccWWW##........',
    '........##cWWccccm####mm####mccccWWc##........',
    '........##mWWcccc#c########c#ccccWWm##........',
    '.........##WWcccc#m###mm###m#ccccWW##.........',
    '.........##cWccccc#cmmccmmc#cccccWc##.........',
    '.........##mWccccWmccccccccmWccccWm##.........',
    '..........##WWccccmmccccccmmccccWW##..........',
    '..........##cWccccc########cccccWc##..........',
    '...........##cWcWWWccccccccWWWcWc##...........',
    '...........##mWWWWWWWWWWWWWWWWWWm##...........',
    '...........##cWWWWWWWWWWWWWWWWWWc##...........',
    '..........##cWWWWWWWWWWWWWWWWWWWWc##..........',
    '.........##cWWWWWWWWWWWWWWWWWWWWWWc##.........',
    '.........##WWWWWWWWWWWWWWWWWWWWWWWW##.........',
    '........##cWWWWWWWWWWWWWWWWWWWWWWWWc##....#...',
    '........##WWWWWWWWWWWWWWWWWWWWWWWWWW##.#####..',
    '........#mWWWWWWWWWWWWWWWWWWWWWWWWWWm##m#mmm#.',
    '.......##cWWWWWWWWWWWWWWWWWWWWWWWWWWc##mmm###.',
    '.......##cWWWWWWWWWWWWWWWWWWWWWWWWWWc#m##mmm##',
    '.......##cWWWWWWWWWWWWWWWWWWWWWWWWWWc#mmm####.',
    '.......##mWWWWcccWWWWWWWWWWWWcccWWWWm#cccm##..',
    '........##WWWWccccWWWWWWWWWWccccWWWW##mccmm#..',
    '........##cWWWccccWWWWWWWWWWccccWWWc##mcmmm#..',
    '.........##WWWWcccWWWWWWWWWWcccWWWW##.ccmm##..',
    '.........##mWWWWWWWWWWWWWWWWWWWWWWm##.ccmm#...',
    '.........####mccWWWWWWWWWWWWWWccm####.cmmm#...',
    '........#########mccWWWWWWccm#########mm##....',
    '........##############################m##.....',
    '........######m################m#########.....',
    '.......#####cWWWc##mm####mm##cWWWc#####.......',
    '......#####mWWWWW############WWWWWm#####......',
    '.....#######WWWWW##mmmmmmmm##WWWWW#######.....',
    '....######c#mWWWc#cWWWWWWWWc#cWWWm#c######....',
    '..####m###cm##m####mcWWWWcm####m##mc###m####..',
    '.####m####cWcmm##mcm#mWWm#mcm##mmcWc####m####.',
    '###mmm#####WWWm#cWcWc#mm#cWcWc#mWWW#####mmm###',
    '###mm######cWW##cccccm##mccccc##WWc######mm###',
    '.###########WW#mWcccWc##cWcccWm#WW###########.',
    '..###########c#mWcccWm##mWcccWm#c###########..',
    '...##....#######ccccc####ccccc#######....##...',
    '.............####ccc######ccc####.............',
    '...............################...............',
    '.................###......###.................'
  ];
  const ANCHO = PIXELES[0].length, ALTO = PIXELES.length, MARGEN = (ALTO - ANCHO) / 2;   // el cuadro es cuadrado: margen a los lados
  // Las piezas de la cara: [columna, fila, filas de píxeles]. Los ojos van en (17, 22) y (25, 22); la nariz en (22, 25); la boca en (19, 26).
  const espejo = filas => filas.map(f => [...f].reverse().join(''));
  const OJOS = {
    loco: ['.##.', '#W##', '####', '.##.'],
    cerrados: ['....', '....', '#..#', '.##.'],
    cachorrito: ['.###.', '#WW##', '#W###', '####W', '.###.'],
    triste: ['#...', '.##.', '####', '.##.'],
    bostezo: ['....', '....', '####', '....'],
  };
  const BOCAS = {
    risa: ['.######.', '.#mmmm#.', '..####..'],
    masca: ['..####..', '..#mm#..', '...##...'],
    bostezo: ['...##...', '..#mm#..', '..#mm#..', '...##...'],
    triste: ['..####..', '.#....#.'],
    base: ['.#....#.', '..####..'],
  };
  /** Los píxeles de unas filas como un camino SVG por color, juntando los seguidos de cada fila. */
  function caminos(filas, x0 = 0, y0 = 0) {
    const d = {};
    filas.forEach((fila, y) => {
      for (let x = 0; x < fila.length;) {
        const c = fila[x]; let n = 1;
        while (fila[x + n] === c) n++;
        if (COLOR[c]) d[c] = (d[c] || '') + `M${x0 + x} ${y0 + y}h${n}v1h-${n}z`;
        x += n;
      }
    });
    return Object.keys(d).map(c => `<path d="${d[c]}" fill="${COLOR[c]}"/>`).join('');
  }
  const pieza = (zona, nombre, dentro) => `<g class="cb-pieza" data-${zona}="${nombre}">${dentro}</g>`;
  function ojos(nombre) {
    const f = OJOS[nombre], gordo = f[0].length > 4 ? 1 : 0;   // los de cachorrito son un píxel más grandes
    return pieza('ojos', nombre, caminos(f, 17 - gordo, 22 - gordo) + caminos(espejo(f), 25, 22 - gordo));
  }
  /** CrazyBunny: el cuerpo en píxeles y todas las caras posibles (el CSS enseña solo la de data-ojos y data-boca). */
  function conejo() {
    return `<div class="cb-conejo" data-ojos="loco" data-boca="risa"><svg class="cb-cuerpo" viewBox="${-MARGEN} 0 ${ALTO} ${ALTO}" shape-rendering="crispEdges" aria-hidden="true">`
      + caminos(PIXELES) + caminos(['##'], 22, 25)
      + Object.keys(BOCAS).map(n => pieza('boca', n, caminos(BOCAS[n], 19, 26))).join('') + Object.keys(OJOS).map(ojos).join('')
      + `</svg><svg class="cb-extra" viewBox="0 0 640 640" aria-hidden="true">${gorro()}${calabaza()}</svg>`
      + '<div class="cb-zetas"><b>z</b><b>Z</b></div></div>';
  }
  /** Qué parte de CrazyBunny hay en el punto (x, y) del cuadro, en tantos por uno: corona, oreja, zanahoria, barriga o cabeza (null fuera). */
  function parte(x, y) {
    const col = x * ALTO - MARGEN, fila = y * ALTO;
    const entre = (v, a, b) => v >= a && v <= b;
    if (entre(fila, 5, 13) && entre(col, 17, 28)) return 'corona';
    if (entre(fila, 0, 14) && (entre(col, 8, 19) || entre(col, 26, 37))) return 'oreja';
    if (entre(col, 38, 46) && entre(fila, 19, 35)) return 'zanahoria';
    if (entre(col, 12, 33) && entre(fila, 35, 46)) return 'barriga';
    if (entre(col, 7, 38) && entre(fila, 14, 34)) return 'cabeza';
    return null;
  }
  // los adornos de las fiestas, dibujados con código encima de la corona (en el lienzo de 640)
  const gorro = () => `<g class="cb-gorro" transform="translate(5 10)"><path d="M240 150 Q300 20 420 60 Q380 90 372 150 Z" fill="#e8343c" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>`
    + `<rect x="226" y="140" width="164" height="34" rx="17" fill="#fff" stroke="${OL}" stroke-width="8"/><circle cx="426" cy="62" r="22" fill="#fff" stroke="${OL}" stroke-width="8"/></g>`;
  const calabaza = () => `<g class="cb-calabaza" transform="translate(5 10)"><path d="M318 62 q-6 -26 14 -36" fill="none" stroke="#3f8f2a" stroke-width="10" stroke-linecap="round"/>`
    + `<ellipse cx="318" cy="118" rx="78" ry="56" fill="#ff8a1f" stroke="${OL}" stroke-width="8"/><path d="M318 64 V172 M276 70 Q260 118 278 168 M360 70 Q376 118 358 168" fill="none" stroke="#c45a12" stroke-width="6"/>`
    + `<path d="M288 110 l14 -16 l14 16 Z M322 110 l14 -16 l14 16 Z M292 136 q26 18 52 0" fill="${OL}"/></g>`;

  /** El dron (aspecto del dron de mascotas de Rouflage): caja con ojo rojo, dos brazos con hélice, patitas y la lente de abajo. */
  function dron() {
    const helice = x => `<g transform="translate(${x} -5.2)"><ellipse class="cb-helice" cx="0" cy="0" rx="4.2" ry="0.7" fill="rgba(220,226,240,.9)" stroke="${OL}" stroke-width="0.6"/></g>`;
    return `<svg class="cb-dron-svg" viewBox="-11 -8 22 15" aria-hidden="true">`
      + `<path d="M-4 -2.4 L-8.6 -4.4 M4 -2.4 L8.6 -4.4" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path d="M-4 -2.4 L-8.6 -4.4 M4 -2.4 L8.6 -4.4" stroke="#3a4258" stroke-width="1.2" stroke-linecap="round"/>`
      + `<path d="M-3 3 L-4 6 M3 3 L4 6" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>`
      + `<rect class="cb-dron-cuerpo" x="-5" y="-3" width="10" height="6" rx="2.4" fill="#3a4258" stroke="${OL}" stroke-width="0.9"/>`
      + '<rect class="cb-dron-tapa" x="-4.4" y="-2.6" width="8.8" height="1.4" rx="0.7" fill="#596582"/>'
      + '<ellipse cx="1.6" cy="0.4" rx="2.4" ry="2.2" fill="#1b2030"/>'
      + '<ellipse class="cb-dron-ojo" cx="1.6" cy="0.4" rx="1.2" ry="1.2" fill="#ff3b4f"/><circle cx="2" cy="0" r="0.4" fill="#fff"/>'
      + '<ellipse class="cb-lente" cx="0" cy="3.4" rx="1.8" ry="0.8" fill="#7ff3ff"/>'
      + helice(-8.6) + helice(8.6) + '</svg>';
  }

  /** Un corazón para San Valentín. */
  const corazon = () => `<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17 C-6 7 2 -4 10 4 C18 -4 26 7 10 17 Z" fill="#ff5c8a" stroke="${OL}" stroke-width="1.2"/></svg>`;
  /** Una zanahoria suelta para la lluvia del secreto «¡CAOS!». */
  const zanahoria = () => `<svg viewBox="-9 -42 18 46" aria-hidden="true">${zanahoriaPiezas()}</svg>`;

  return { conejo, parte, dron, zanahoria, corazon };
})();
if (typeof module !== 'undefined') module.exports = ASISTENTE_DIBUJO;

;
// Fans Of · web · la ESCENA del asistente CrazyBunny (tarea 659): pone en la página el dron aparcado (en el menú, junto a ENTRAR), la capa
// con el dron que vuela, el haz, el holograma, el panel que habla, el aro y el rayito de las guías, y los efectos de los secretos.
// Solo pantalla: no decide nada (lo decide asistente.js con ASISTENTE_REGLAS). Cada toque se avisa con las funciones que le pasa monta().
'use strict';
const ASISTENTE_ESCENA = (() => {
  const D = ASISTENTE_DIBUJO, ANCHO = 200, ALTO = 300, MANTENER_MS = 1800;
  const t = (s, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(s, d) : s.replace(/\{(\w+)\}/g, (m, k) => (d && k in d ? d[k] : m)));
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let el = {}, avisos = {}, escribiendo = null, acaba = null, bocaQuieta = 'risa', bocadilloFuera = null;

  // un toque corto o largo (mantener el dedo) sobre un elemento: corto(ev) o largo(ev)
  function toques(nodo, corto, largo) {
    let reloj = null, hecho = false;
    nodo.addEventListener('pointerdown', ev => { hecho = false; clearTimeout(reloj); reloj = setTimeout(() => { hecho = true; largo(ev); }, MANTENER_MS); });
    const suelta = ev => { clearTimeout(reloj); if (!hecho && ev.type === 'pointerup') corto(ev); hecho = true; };
    for (const tipo of ['pointerup', 'pointercancel', 'pointerleave']) nodo.addEventListener(tipo, suelta);
  }

  /** Monta todo. base: la carpeta asistente/ · on: { hangar, conejo(parte, largo), dron(largo), cerrar, voz } */
  function monta(base, on) {
    avisos = on;
    const cuenta = document.getElementById('m-cuenta'), menu = cuenta && cuenta.parentNode;
    if (!menu) return false;
    el.hangar = document.createElement('button');
    Object.assign(el.hangar, { type: 'button', className: 'cb-hangar', innerHTML: D.dron() });
    el.hangar.setAttribute('aria-label', t('Ayuda de nuestro asistente'));
    menu.insertBefore(el.hangar, cuenta);
    el.hangar.addEventListener('click', () => avisos.hangar());
    el.capa = document.createElement('div'); el.capa.className = 'cb-capa';
    el.capa.innerHTML = '<div class="cb-oscuro"></div><div class="cb-aro"></div><div class="cb-laser"></div>'
      + `<div class="cb-vuelo"><div class="cb-haz"><div class="cb-rayo"></div><div class="cb-base"></div><div class="cb-holo">${D.conejo(base)}</div></div>`
      + `<div class="cb-vuelo-dron" role="button" tabindex="-1" aria-hidden="true">${D.dron()}</div></div><p class="cb-bocadillo" aria-live="polite"></p>`
      + `<div class="cb-panel" role="dialog" aria-label="CrazyBunny"><div class="cb-quien">CRAZYBUNNY <small></small></div><p class="cb-dice" aria-live="polite"></p><div class="cb-botones"></div>`
      + `<button type="button" class="cb-redondo cb-voz"></button><button type="button" class="cb-redondo cb-cerrar" aria-label="${t('Cerrar')}">${ICONO_X}</button></div>`;
    document.body.appendChild(el.capa);
    const q = s => el.capa.querySelector(s);
    Object.assign(el, { vuelo: q('.cb-vuelo'), conejo: q('.cb-conejo'), dron: q('.cb-vuelo-dron'), panel: q('.cb-panel'), dice: q('.cb-dice'),
      botones: q('.cb-botones'), contador: q('.cb-quien small'), bocadillo: q('.cb-bocadillo'), aro: q('.cb-aro'), laser: q('.cb-laser'), voz: q('.cb-voz') });
    q('.cb-oscuro').addEventListener('click', () => avisos.cerrar());
    q('.cb-cerrar').addEventListener('click', () => avisos.cerrar());
    el.voz.addEventListener('click', () => avisos.voz());
    toques(el.conejo, ev => avisos.conejo(parteDe(ev), false), ev => avisos.conejo(parteDe(ev), true));
    toques(el.dron, () => avisos.dron(false), () => avisos.dron(true));
    return true;
  }
  const ICONO_X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5 L15 15 M15 5 L5 15" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>';
  const ICONO_VOZ = on => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8 H6 L10 4.5 V15.5 L6 12 H3 Z" fill="#20102c"/>`
    + (on ? '<path d="M13 7 Q15 10 13 13 M15 5 Q18.5 10 15 15" fill="none" stroke="#20102c" stroke-width="1.8" stroke-linecap="round"/>'
      : '<path d="M13 7.5 L18 12.5 M18 7.5 L13 12.5" stroke="#20102c" stroke-width="1.8" stroke-linecap="round"/>') + '</svg>';
  function parteDe(ev) {
    const r = el.conejo.getBoundingClientRect();
    return D.parte((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
  }

  // ---------- el vuelo ----------
  const pon = (x, y, s) => { const v = el.vuelo.style; v.setProperty('--x', x + 'px'); v.setProperty('--y', y + 'px'); v.setProperty('--s', s); };
  /** Dónde está el dron aparcado, como posición del grupo que vuela. */
  function enHangar() { const r = el.hangar.getBoundingClientRect(), s = r.width / 100; return [r.left - 50 * s, r.top, s]; }
  /** El sitio de proyectar: en medio del hueco que deja el panel. */
  function enMedio() {
    const arriba = el.panel.getBoundingClientRect().top || innerHeight - 220, s = Math.min(1, (arriba - 16) / ALTO);
    return [innerWidth / 2 - ANCHO * s / 2, Math.max(8, (arriba - ALTO * s) / 2), s];
  }
  /** El sitio junto a lo que enseña una guía (r: su rectángulo): debajo si cabe y, si no, encima. */
  function junto(r) {
    const s = 0.62, alto = ALTO * s, ancho = ANCHO * s, limite = el.panel.getBoundingClientRect().top || innerHeight;
    let y = r.bottom + 10;
    if (y + alto > limite) y = Math.max(4, r.top - alto - 30);   // encima: un poco más lejos, que el holograma asoma por debajo del grupo
    const x = Math.min(innerWidth - ancho - 6, Math.max(6, r.left + r.width / 2 - ancho / 2));
    return [x, y, s];
  }
  /** El sitio de la esquina: abajo a la derecha, pequeño, encima de la barra de abajo del móvil (como Semaforín en /gestion). */
  function enEsquina() {
    const s = 0.42, barra = document.querySelector('.pn-barra'), abajo = barra && barra.offsetHeight ? 84 : 16;
    return [innerWidth - ANCHO * s - 6, innerHeight - abajo - ALTO * s, s];
  }
  const esquina = on => el.capa.classList.toggle('cb-esquina', on);
  const enLaEsquina = () => el.capa.classList.contains('cb-esquina');
  /** El bocadillo de la esquina: escribe la frase moviendo la boca y se va solo a los `ms`. */
  function bocadillo(texto, ms = 7000) {
    clearTimeout(bocadilloFuera);
    const r = el.conejo.getBoundingClientRect();
    Object.assign(el.bocadillo.style, { right: Math.max(8, innerWidth - r.left - 14) + 'px', bottom: Math.max(8, innerHeight - r.top - r.height * 0.55) + 'px' });
    el.bocadillo.classList.add('cb-on');
    const fin = di(texto, el.bocadillo);
    bocadilloFuera = setTimeout(() => el.bocadillo.classList.remove('cb-on'), ms);
    return fin;
  }
  const callaBocadillo = () => { clearTimeout(bocadilloFuera); el.bocadillo.classList.remove('cb-on'); };
  async function despega() {
    el.vuelo.style.transition = 'none'; pon(...enHangar()); void el.vuelo.offsetWidth; el.vuelo.style.transition = '';
    el.hangar.classList.add('cb-fuera'); el.capa.classList.add('cb-volando', 'cb-abierto');
  }
  async function vuela(sitio, ms = 1000) { pon(...sitio); await espera(ms); }
  async function proyecta(on) { el.vuelo.classList.toggle('cb-proyecta', on); await espera(on ? 1250 : 450); }
  async function aterriza() {
    el.capa.classList.remove('cb-abierto', 'cb-guiando'); await vuela(enHangar(), 1000);
    el.capa.classList.remove('cb-volando'); el.hangar.classList.remove('cb-fuera');
  }

  // ---------- el panel ----------
  const panel = on => el.capa.classList.toggle('cb-con-panel', on);
  /** Dice el texto letra a letra moviendo la boca. Devuelve una promesa que acaba al terminar de escribir. */
  //  Si otra frase la corta, la cortada acaba igual (con lo que se había escrito): quien la esperaba sigue y nada se queda colgado.
  function di(texto, donde = el.dice) {
    clearInterval(escribiendo); if (acaba) acaba();
    donde.textContent = '';
    return new Promise(fin => {
      let i = 0;
      acaba = () => { acaba = null; clearInterval(escribiendo); el.conejo.dataset.boca = bocaQuieta; fin(); };
      escribiendo = setInterval(() => {
        donde.textContent = texto.slice(0, ++i);
        if (i % 3 === 0) el.conejo.dataset.boca = el.conejo.dataset.boca === 'masca' ? 'risa' : 'masca';
        if (i >= texto.length) acaba();
      }, 26);
    });
  }
  /** Los botones de abajo: [{ texto, clase, fn } o { texto, clase, href }] */
  function botones(lista) {
    el.botones.textContent = '';
    for (const b of lista) {
      const n = document.createElement(b.href ? 'a' : 'button');
      n.className = 'cb-boton' + (b.clase ? ' ' + b.clase : ''); n.textContent = b.texto;
      if (b.href) n.href = b.href; else { n.type = 'button'; n.addEventListener('click', b.fn); }
      el.botones.appendChild(n);
    }
    // con más o menos botones el panel cambia de alto: CrazyBunny se recoloca encima (salvo en una guía, que ya va a su sitio)
    if (abierto() && !el.capa.classList.contains('cb-guiando')) pon(...enMedio());
  }
  const contador = texto => { el.contador.textContent = texto; };
  function voz(on) { el.voz.innerHTML = ICONO_VOZ(on); el.voz.setAttribute('aria-label', t(on ? 'Quitar la voz' : 'Poner la voz')); }

  // ---------- la cara y los efectos ----------
  function cara(ojos, boca) { if (ojos) el.conejo.dataset.ojos = ojos; if (boca) { bocaQuieta = boca; el.conejo.dataset.boca = boca; } }
  /** Pone una clase en la capa durante `ms` (sin ms, para siempre; con ms = 0, la quita). */
  function clase(nombre, ms) {
    el.capa.classList.toggle(nombre, ms !== 0);
    if (ms) setTimeout(() => el.capa.classList.remove(nombre), ms);
  }
  function suelta(html, clase, estilo, ms) {
    const n = document.createElement('div'); n.className = clase; n.innerHTML = html; Object.assign(n.style, estilo);
    el.capa.appendChild(n); setTimeout(() => n.remove(), ms); return n;
  }
  function lluvia(dibujo, cuantas = 26) {
    for (let i = 0; i < cuantas; i++) suelta(dibujo(), 'cb-cae', { left: Math.random() * (innerWidth - 24) + 'px', animationDelay: Math.random() * 1.3 + 's' }, 3400);
  }
  const grito = texto => suelta('', 'cb-grito', {}, 1900).textContent = texto;
  const flash = () => suelta('', 'cb-flash', {}, 600);
  const escaner = () => suelta('', 'cb-escaner', {}, 3400);
  function chispas(cuantas = 14) {
    if (!abierto()) return;   // con el holograma guardado no hay de dónde salir
    const r = el.conejo.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
    for (let i = 0; i < cuantas; i++) {
      const a = i / cuantas * Math.PI * 2, d = 50 + Math.random() * 40;
      suelta('', 'cb-chispa', { left: cx + 'px', top: cy + 'px', '--dx': Math.cos(a) * d + 'px', '--dy': Math.sin(a) * d + 'px' }, 900);
    }
  }
  function gigante() { const n = document.createElement('div'); n.className = 'cb-gigante'; n.innerHTML = D.zanahoria(); el.conejo.appendChild(n); setTimeout(() => n.remove(), 2700); }
  /** Un bocadillo pequeño junto al dron aparcado. */
  function nota(texto) {
    const r = el.hangar.getBoundingClientRect();
    suelta('', 'cb-nota', { top: r.bottom + 8 + 'px', left: Math.max(8, Math.min(innerWidth - 240, r.left - 90)) + 'px' }, 4600).textContent = texto;
  }
  /** El aro y el rayito sobre lo que enseña una guía (r: su rectángulo, o null para quitarlos). */
  function senala(r) {
    el.aro.classList.toggle('cb-on', !!r); el.laser.classList.toggle('cb-on', !!r);
    if (!r) return;
    Object.assign(el.aro.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    const d = el.dron.getBoundingClientRect(), x1 = d.left + d.width / 2, y1 = d.top + d.height * 0.8;
    const x2 = r.left + r.width / 2, y2 = r.top > y1 ? r.top : r.bottom;
    Object.assign(el.laser.style, { left: x1 + 'px', top: y1 + 'px', height: Math.hypot(x2 - x1, y2 - y1) + 'px', transform: `rotate(${Math.atan2(x1 - x2, y2 - y1) * 180 / Math.PI}deg)` });
  }
  const guiando = on => el.capa.classList.toggle('cb-guiando', on);
  const abierto = () => el.capa.classList.contains('cb-abierto');
  const dorado = on => { el.hangar.classList.toggle('cb-dorado', on); el.dron.classList.toggle('cb-dorado', on); };

  return { monta, despega, vuela, proyecta, aterriza, enMedio, junto, panel, di, botones, contador, voz, cara, clase, lluvia, grito, flash, escaner, chispas,
    gigante, nota, senala, guiando, abierto, dorado, enEsquina, esquina, enLaEsquina, bocadillo, callaBocadillo };
})();

;
// Fans Of · web · el ASISTENTE CrazyBunny de la portada (tarea 659): el dron aparcado junto a ENTRAR; al tocarlo baja, enciende el haz
// y CrazyBunny (holograma) saluda según la hora, cuenta curiosidades ciertas, recomienda un juego, te guía por la web y esconde 30 secretos.
// Cero servidor: lo suyo se guarda en este navegador (localStorage 'fansof-asistente'). Voz del dispositivo (speechSynthesis) que se puede apagar.
// Sale para todos en la portada (Daniel, 06-12). Reglas: reglas.js · pantalla: escena.js · textos: frases.js.
'use strict';
const ASISTENTE = (() => {
  const R = ASISTENTE_REGLAS, F = ASISTENTE_FRASES, E = ASISTENTE_ESCENA, G = ASISTENTE_GUIAS;
  const GUARDADO = 'fansof-asistente', BILINGUE = 'fansof-asistente-bilingue', DORMIR_MS = 30000, CHARLA_MS = 45000;
  const t = (s, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(s, d) : s.replace(/\{(\w+)\}/g, (m, k) => (d && k in d ? d[k] : m)));
  const azar = lista => lista[Math.floor(Math.random() * lista.length)];
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const ingles = () => typeof NUCLEO !== 'undefined' && NUCLEO.idioma === 'en';
  let estado = R.limpia(null), vistas = [], sabidas = 0, juegosSeguidos = 0, tiempos = [], toquesDron = [], teclas = [], bocados = 0;
  let abiertoEn = 0, plantones = 0, dormido = false, relojSueño = null, relojCharla = null, ocupado = false, vez = 0;   // vez: cuántas veces se ha abierto (una guía de otra vez se para)

  // ---------- guardar (solo este navegador) ----------
  function lee() { try { estado = R.limpia(JSON.parse(localStorage.getItem(GUARDADO) || 'null')); } catch (e) { estado = R.limpia(null); } }
  function guarda() {
    try { localStorage.setItem(GUARDADO, JSON.stringify(estado)); }
    catch (e) { console.warn('Asistente: este navegador no deja guardar; los secretos valen hasta recargar.', e); }
  }

  // ---------- la voz del dispositivo ----------
  const hayVoz = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  function habla(texto) {
    if (!hayVoz() || !estado.voz) return;
    const lang = ingles() ? 'en' : 'es', u = new SpeechSynthesisUtterance(texto.replace(/[«»]/g, ''));
    const v = speechSynthesis.getVoices().find(x => x.lang === (lang === 'es' ? 'es-ES' : 'en-GB')) || speechSynthesis.getVoices().find(x => x.lang.startsWith(lang));
    if (v) u.voice = v;
    u.lang = v ? v.lang : lang; u.rate = 1.08; u.pitch = 1.5;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function cambiaVoz() { estado.voz = !estado.voz; guarda(); E.voz(estado.voz); if (!estado.voz && hayVoz()) speechSynthesis.cancel(); }
  /** Lo dice en el panel (y en voz alta): el texto ya traducido. */
  function di(texto) { despierta(); habla(texto); return E.enLaEsquina() ? E.bocadillo(texto) : E.di(texto); }

  // ---------- los juegos de la página (para contar y recomendar) ----------
  // las mismas que cuenta la biblioteca (biblioteca/portada-catalogo.js, leerJuegos): sin las del Archivo ni las escondidas
  const juegos = () => [...document.querySelectorAll('section.game')].filter(s => s.dataset.tipo !== 'Archivo' && !s.hidden && s.querySelector('a.play'));
  function contador() { E.contador(t(F.ROTULOS.contador, { n: estado.secretos.length, total: R.TOTAL })); }

  // ---------- secretos ----------
  function secreto(id) {
    const r = R.descubre(estado, id);
    if (!r.nuevos.length) return null;
    estado = r.estado; guarda(); contador(); E.chispas();
    if (r.nuevos.includes('coleccionista')) E.dorado(true);
    if (r.nuevos.includes('maestro')) E.clase('cb-maestro');
    const datos = F.SECRETOS.find(s => s.id === id);
    return t(F.SECRETO, { nombre: t(datos.nombre) });
  }
  /** Dice la frase de un secreto y, si es nuevo, que lo has encontrado. */
  function cuentaSecreto(id, n) {
    const s = F.SECRETOS.find(x => x.id === id), frase = t(ingles() && s.fraseEn ? s.fraseEn : s.frase, { n });
    const nuevo = secreto(id);
    return di(nuevo ? frase + ' ' + nuevo : frase);
  }

  // ---------- abrir y cerrar ----------
  function hoy() {
    const d = new Date(), dos = n => String(n).padStart(2, '0');
    return { dia: `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`, hora: d.getHours(), mes: d.getMonth() + 1, d: d.getDate() };
  }
  async function abre() {
    if (ocupado || E.abierto()) return;
    ocupado = true;
    const h = hoy(), r = R.abre(estado, h.dia);
    estado = r.estado; guarda(); abiertoEn = Date.now(); vez++;
    E.cara('loco', 'risa'); E.voz(estado.voz); contador();
    await E.despega(); await E.vuela(E.enMedio(), 1050); await E.proyecta(true); E.panel(true);
    ocupado = false;
    await saluda(h, r);
    menu();
  }
  async function saluda(h, r) {
    const fiesta = R.fiesta(h.mes, h.d);
    if (fiesta) E.clase('cb-fiesta-' + fiesta);
    const toca = R.alAbrir({ hora: h.hora, fiesta, secretos: estado.secretos, deVisita: r.secretos });
    toca.apunta.forEach(secreto);
    if (toca.dice === 'bug') E.clase('cb-fallo', 1600);
    if (toca.dice === fiesta && fiesta) FIESTAS[fiesta]();
    if (toca.dice) return cuentaSecreto(toca.dice);
    const hola = r.volvio && Math.random() < 0.5 ? F.VUELVES : azar(F.SALUDOS[R.franja(h.hora)]);
    return di(t(hola) + ' ' + t(F.PRESENTA));
  }
  const FIESTAS = {
    halloween: () => {}, navidad: () => {}, inocentes: () => {},
    anonuevo: () => E.lluvia(ASISTENTE_DIBUJO.zanahoria, 30),
    sanvalentin: () => E.lluvia(ASISTENTE_DIBUJO.corazon, 30),
  };
  async function cierra() {
    if (ocupado || !E.abierto()) return;
    ocupado = true; clearTimeout(relojSueño); clearTimeout(relojCharla); E.senala(null); E.guiando(false); E.callaBocadillo(); E.esquina(false);
    if (estado.esquina) { estado.esquina = false; guarda(); }   // cerrado del todo: la próxima vez no vuelve solo a la esquina
    const c = R.cierre(plantones, Date.now() - abiertoEn); plantones = c.plantones;
    if (c.secreto) { E.cara('triste', 'triste'); await cuentaSecreto(c.secreto); await espera(1600); }
    else { const adios = t(azar(F.DESPEDIDAS)); habla(adios); E.di(adios); await espera(700); }
    E.panel(false); await E.proyecta(false); await E.aterriza();
    E.clase('cb-mareo', 0); E.clase('cb-duerme', 0); dormido = false; ocupado = false;
  }

  // ---------- el menú y lo que pide ----------
  function menu() {
    E.botones([{ texto: t(F.BOTONES.algo), fn: curiosidad }, { texto: t(F.BOTONES.juego), fn: recomienda }, { texto: t(F.BOTONES.ayuda), clase: 'cb-azul', fn: ayudas },
      { texto: t(F.BOTONES.esquina), clase: 'cb-verde', fn: aEsquina }]);
  }
  function unaCuriosidad() {
    const lista = R.curiosidades(F.CURIOSIDADES, F.CURIOSIDADES_ALFA, typeof NUCLEO !== 'undefined' && NUCLEO.alfa);
    const r = R.siguiente(lista.length, vistas, Math.random()); vistas = r.vistos;
    const c = lista[r.i];
    return typeof c === 'string' ? t(c) : t(c.t, { n: juegos().length });
  }
  function curiosidad() {
    juegosSeguidos = 0;
    const texto = unaCuriosidad();
    if (++sabidas === 10) return di(texto).then(() => espera(900)).then(() => cuentaSecreto('sabio'));
    return di(texto);
  }
  async function recomienda() {
    const lista = juegos();
    if (!lista.length) return di(t(F.SIN_JUEGOS));
    let j = azar(lista);
    if (++juegosSeguidos === 5) { j = await ruleta(lista); await cuentaSecreto('indeciso'); await espera(700); }
    const nombre = j.querySelector('h2').textContent.trim(), frase = (j.querySelector('p').textContent.split(/(?<=[.!?])\s/)[0] || '').trim();
    E.botones([{ texto: t(F.BOTONES.jugar), clase: 'cb-verde', href: j.querySelector('a.play').href }, { texto: t(F.BOTONES.juego), fn: recomienda },
      { texto: t(F.BOTONES.volver), clase: 'cb-azul', fn: () => { menu(); di(t(F.AYUDA)); } }]);
    return di(t(F.JUEGO, { juego: nombre, texto: frase }));
  }
  async function ruleta(lista) {
    let j = lista[0];
    for (let i = 0; i < 12; i++) { j = azar(lista); E.di(j.querySelector('h2').textContent.trim()); await espera(90 + i * 12); }
    return j;
  }
  function ayudas() {
    E.botones([...G.map(g => ({ texto: t(g.titulo), fn: () => guia(g) })), { texto: t(F.BOTONES.volver), clase: 'cb-azul', fn: () => { menu(); di(t(F.AYUDA)); } }]);
    return di(t(F.AYUDA));
  }

  // ---------- las guías: el dron lleva a CrazyBunny hasta cada sitio ----------
  const visible = n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden'; };
  const busca = donde => donde.map(s => document.querySelector(s)).find(n => n && visible(n)) || null;
  async function guia(g) {
    const esta = vez, sigue = () => vez === esta && E.abierto();   // cerrar (o cerrar y volver a abrir) para la guía
    E.guiando(true);
    let hecha = true;
    for (let i = 0; i < g.pasos.length; i++) {
      const paso = g.pasos[i];
      if (paso.donde.includes('#biblioteca')) document.dispatchEvent(new Event('portada:abrir'));   // la portada corta la tiene plegada
      const n = busca(paso.donde);
      if (!n) { hecha = false; await di(t(F.NO_ESTA)); break; }
      if (!n.closest('nav')) { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); await espera(650); }
      if (!sigue()) return;
      E.senala(null); await E.vuela(E.junto(n.getBoundingClientRect()), 900);
      if (!sigue()) return;
      E.senala(n.getBoundingClientRect());
      const ultimo = i === g.pasos.length - 1;
      await new Promise(listo => { E.botones([{ texto: t(ultimo ? F.BOTONES.fin : F.BOTONES.siguiente), clase: 'cb-verde', fn: listo }]); di(t(paso.texto)); });
      if (!sigue()) return;
    }
    E.senala(null); E.guiando(false); await E.vuela(E.enMedio(), 900);
    if (!sigue()) return;
    menu();
    if (!hecha) return di(t(F.AYUDA));
    const r = R.guiaHecha(estado, g.id); estado = r.estado; guarda();
    if (r.secreto && !estado.secretos.includes(r.secreto)) return cuentaSecreto(r.secreto);
    return di(t(F.AYUDA));
  }

  // ---------- tocar a CrazyBunny y al dron ----------
  const PARTES = {
    zanahoria: () => { E.cara(null, 'masca'); setTimeout(() => E.cara(null, 'risa'), 700); if (++bocados === 3) { bocados = 0; return cuentaSecreto('mordisco'); } return di(t(F.NAM)); },
    corona: () => cuentaSecreto('corona'),
    oreja: () => { E.clase('cb-meneo', 1000); return cuentaSecreto('oreja'); },
  };
  // ---------- la esquina: pequeño abajo a la derecha, cuenta algo de vez en cuando; al tocarle vuelve el menú ----------
  async function aEsquina() {
    if (ocupado) return;
    ocupado = true; E.panel(false); E.esquina(true); await E.vuela(E.enEsquina(), 900);
    estado.esquina = true; guarda(); ocupado = false;
    di(t(F.ESQUINA)); charla();
  }
  /** Al entrar en la página, si lo dejaste en la esquina, vuelve directo allí. */
  async function vuelveAEsquina() {
    if (ocupado || E.abierto()) return;
    ocupado = true; E.cara('loco', 'risa'); E.voz(estado.voz); contador(); E.esquina(true);
    await E.despega(); await E.vuela(E.enEsquina(), 1050); await E.proyecta(true);
    ocupado = false; di(t(F.ESQUINA_HOLA)); charla();
  }
  async function salEsquina() {
    if (ocupado) return;
    ocupado = true; clearTimeout(relojCharla); E.callaBocadillo(); E.esquina(false);
    estado.esquina = false; guarda(); E.panel(true); await E.vuela(E.enMedio(), 900);
    ocupado = false; menu(); di(t(F.AYUDA));
  }
  function charla() {
    clearTimeout(relojCharla);
    relojCharla = setTimeout(() => { if (!E.enLaEsquina()) return; if (!ocupado) di(unaCuriosidad()); charla(); }, CHARLA_MS);
  }
  function tocaConejo(parte, largo) {
    if (E.enLaEsquina()) return largo ? null : salEsquina();
    if (dormido) { despierta(); return cuentaSecreto('dormido'); }
    despierta();
    if (largo) return parte === 'barriga' ? cosquillas() : null;
    if (PARTES[parte]) return PARTES[parte]();
    const r = R.toque(tiempos, Date.now()); tiempos = r.tiempos;
    const s = R.secretoDeToques(r.seguidos);
    if (s === 'mareo') { E.clase('cb-mareo', 3000); return cuentaSecreto('mareo'); }
    if (s === 'caos') { E.clase('cb-mareo', 0); E.grito(t('¡CAOS!')); E.lluvia(ASISTENTE_DIBUJO.zanahoria); return cuentaSecreto('caos'); }
    if (r.seguidos > 1) return null;
    E.clase('cb-salta', 460);
    return di(t(azar(F.TOQUES)));
  }
  function cosquillas() { E.clase('cb-risa', 1600); E.cara('cerrados', 'risa'); setTimeout(() => E.cara('loco'), 1600); return cuentaSecreto('cosquillas'); }
  function tocaDron(largo) {
    despierta();
    if (largo) { E.flash(); return cuentaSecreto('foto'); }
    const r = R.toque(toquesDron, Date.now()); toquesDron = r.tiempos;
    if (r.seguidos === 3) { E.escaner(); return cuentaSecreto('escaneo', juegos().length); }
    return null;
  }

  // ---------- dormirse, agitar, teclas, el fondo de la página, cambiar de idioma ----------
  function despierta() {
    if (dormido) { dormido = false; E.clase('cb-duerme', 0); E.cara('loco', 'risa'); }
    clearTimeout(relojSueño);
    relojSueño = setTimeout(() => { if (!E.abierto() || ocupado || E.enLaEsquina()) return; dormido = true; E.clase('cb-duerme'); E.cara('cerrados', 'base'); E.di(t('Zzz…')); }, DORMIR_MS);
  }
  let ultimaSacudida = 0;
  function alAgitar(ev) {
    const a = ev.acceleration || {}, fuerza = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (!E.abierto() || fuerza < 22 || Date.now() - ultimaSacudida < 3000) return;
    ultimaSacudida = Date.now(); E.clase('cb-fallo', 1500); cuentaSecreto('agitar');
  }
  const EFECTO_TECLA = { retro: () => E.clase('cb-retro', 6000), microblizz: () => E.clase('cb-rabia', 2600), zanahoria: () => E.gigante(), lola: () => {} };
  function alTecla(ev) {
    if (!E.abierto() || /input|textarea|select/i.test((ev.target && ev.target.tagName) || '')) return;
    const r = R.tecla(teclas, ev.key); teclas = r.teclas;
    if (r.secreto) { EFECTO_TECLA[r.secreto](); cuentaSecreto(r.secreto); }
  }
  function alBajar() {
    if (E.abierto() || estado.secretos.includes('fondo')) return;
    if (scrollY + innerHeight < document.documentElement.scrollHeight - 4) return;
    const s = F.SECRETOS.find(x => x.id === 'fondo'), nuevo = secreto('fondo');
    E.nota(t(s.frase) + (nuevo ? ' ' + nuevo : ''));
  }
  // cambiar de verdad de idioma con él abierto (la página se recarga): se apunta para dar el secreto al volver
  function alIdioma(ev) {
    const a = E.abierto() && ev.target.closest('[data-idioma]');
    if (!a || !a.dataset.idioma || a.dataset.idioma === (NUCLEO.idioma || 'es')) return;
    try { sessionStorage.setItem(BILINGUE, '1'); }
    catch (e) { console.warn('Asistente: sin sessionStorage no se puede dar el secreto «bilingüe».', e); }
  }
  function vieneDeOtroIdioma() {
    let de = false;
    try { de = sessionStorage.getItem(BILINGUE) === '1'; sessionStorage.removeItem(BILINGUE); }
    catch (e) { console.warn('Asistente: sin sessionStorage no se puede dar el secreto «bilingüe».', e); return; }
    if (!de) return;
    const s = F.SECRETOS.find(x => x.id === 'bilingue'), nuevo = secreto('bilingue');
    E.nota(t(ingles() ? s.fraseEn : s.frase) + (nuevo ? ' ' + nuevo : ''));
  }

  /** Arranca en la portada. base: la carpeta asistente/ ('asistente/'). */
  function arranca(base = 'asistente/') {
    lee();
    if (!E.monta(base, { hangar: abre, cerrar: cierra, voz: cambiaVoz, conejo: tocaConejo, dron: tocaDron })) return false;
    if (estado.secretos.includes('coleccionista')) E.dorado(true);
    if (estado.secretos.includes('maestro')) E.clase('cb-maestro');
    addEventListener('devicemotion', alAgitar);
    addEventListener('keydown', alTecla);
    addEventListener('scroll', alBajar, { passive: true });
    document.addEventListener('click', alIdioma, true);
    addEventListener('keydown', ev => { if (ev.key === 'Escape') cierra(); });
    setTimeout(vieneDeOtroIdioma, 1200);
    if (estado.esquina) setTimeout(vuelveAEsquina, 1500);
    addEventListener('resize', () => { if (E.enLaEsquina() && !ocupado) E.vuela(E.enEsquina(), 0); });
    return true;
  }
  return { arranca, abre, cierra };
})();
