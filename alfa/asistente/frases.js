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
