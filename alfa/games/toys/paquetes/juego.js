// Fans Of · paquete games/toys/paquetes/juego.js (construir, ADR 276): 39 archivos; la tabla de líneas va en games/toys/paquetes/juego.js.lineas.json
// Fans of Toys · datos · TEXTOS: los nombres que salen en varias pantallas (meses, botones de cada decisión y lo que mueve la demanda),
// para que todas los escriban igual. En español; se enseñan con tr(...) y su inglés está en idioma/en.js.
'use strict';
TY.TEXTOS = TY.congela({
  juego: 'FANS OF TOYS',
  meses: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  cantidades: { nada: 'Nada', poca: 'Poca', media: 'Media', mucha: 'Mucha' },
  precios: { barato: 'Barato', normal: 'Normal', caro: 'Caro' },
  publicidad: { nada: 'Nada', redes: 'Redes', tele: 'Tele' },
  factores: { precio: 'Precio', publicidad: 'Publicidad', temporada: 'Temporada', moda: 'De moda', empresa: 'Mejoras y noticias', resaca: 'Resaca del anuncio', minijuego: 'Minijuego' },
});

;
// Fans of Toys · datos · JUGUETES: lo que Microblizz fabrica de sus franquicias. De cada uno: lo que cuesta hacer una unidad, su precio
// normal, lo que cuesta el molde (se paga solo la primera vez) y cuántas unidades se venden en un mes normal a precio normal.
// `desde` es el nivel de la cuenta en que aparece; `azar` (opcional) multiplica el baile de la demanda. Nombres en español: su inglés,
// en idioma/en.js. Cifras de partida (tarea #259).
'use strict';
TY.JUGUETES = TY.congela([
  { id: 'bunny', nombre: 'Peluche de CrazyBunny', franquicia: 'animales', coste: 4, precio: 12, molde: 80, demanda: 40, desde: 0 },
  { id: 'becario', nombre: 'Becario articulado', franquicia: 'oficina', coste: 3, precio: 8, molde: 50, demanda: 55, desde: 0 },
  { id: 'zombi', nombre: 'No-muerto de goma', franquicia: 'nomuertos', coste: 2, precio: 6, molde: 40, demanda: 70, desde: 0 },
  { id: 'slime', nombre: 'Slime de Pop en bote', franquicia: 'pop', coste: 3, precio: 10, molde: 60, demanda: 50, desde: 0 },
  { id: 'lola', nombre: 'Lola de Recursos Humanos', franquicia: 'oficina', coste: 6, precio: 18, molde: 120, demanda: 34, desde: 0 },
  { id: 'streamer', nombre: 'Streamer con aro de luz', franquicia: 'streamers', coste: 8, precio: 22, molde: 160, demanda: 30, desde: 0 },
  { id: 'caja', nombre: 'Caja sorpresa Animales Locos', franquicia: 'animales', coste: 5, precio: 15, molde: 150, demanda: 45, azar: 2, desde: 0 },
  { id: 'survivalbot', nombre: 'SurvivalBot de cuerda', franquicia: 'ciber', coste: 9, precio: 26, molde: 200, demanda: 28, desde: 1 },
  { id: 'trituradora', nombre: 'Trituradora de juguete', franquicia: 'oficina', coste: 11, precio: 32, molde: 240, demanda: 24, desde: 2 },
  { id: 'ceo', nombre: 'Figura del CEO con maletín', franquicia: 'oficina', coste: 14, precio: 45, molde: 320, demanda: 18, desde: 3 },
]);
// las franquicias que pueden ponerse de moda un trimestre
TY.FRANQUICIAS = TY.congela({ animales: 'Animales Locos', oficina: 'La Torre Microblizz', nomuertos: 'No-muertos', pop: 'Cultura Pop', streamers: 'Streamers', ciber: 'Ciberpunks' });

;
// Fans of Toys · datos · RAROS: los errores de fábrica que a veces salen en el mes, de edición limitada. Cuestan poco, no llevan molde y
// se venden a precio de coleccionista, pero casi nadie los quiere: la demanda es pequeña. Fabricar uno lo guarda en la vitrina para siempre.
// `base` es el juguete del que sale su dibujo. TY.TODOS junta los juguetes normales y los raros (lo que recibe el dominio).
'use strict';
TY.RAROS = TY.congela([
  { id: 'raro-bunny', base: 'bunny', raro: true, nombre: 'Peluche con tres orejas', franquicia: 'animales', coste: 8, precio: 30, molde: 0, demanda: 7, desde: 0,
    texto: 'Salió con una oreja de más. Los coleccionistas dicen que es la buena.' },
  { id: 'raro-becario', base: 'becario', raro: true, nombre: 'Becario con el brazo al revés', franquicia: 'oficina', coste: 6, precio: 20, molde: 0, demanda: 7, desde: 0,
    texto: 'Control de calidad lo dio por válido: «tampoco se queja».' },
  { id: 'raro-zombi', base: 'zombi', raro: true, nombre: 'No-muerto que huele a fresa', franquicia: 'nomuertos', coste: 5, precio: 15, molde: 0, demanda: 7, desde: 0,
    texto: 'Se les cayó el perfume en la cinta. Ahora nadie quiere abrazarlo.' },
  { id: 'raro-lola', base: 'lola', raro: true, nombre: 'Lola en «reunión que podía ser un correo»', franquicia: 'oficina', coste: 12, precio: 45, molde: 0, demanda: 7, desde: 0,
    texto: 'Trae un reloj que se para a los cinco minutos. Como las reuniones de verdad, al revés.' },
  { id: 'raro-streamer', base: 'streamer', raro: true, nombre: 'Streamer con el aro de luz fundido', franquicia: 'streamers', coste: 16, precio: 55, molde: 0, demanda: 7, desde: 0,
    texto: 'Directo cancelado por «problemas técnicos». Cuesta más que el normal.' },
  { id: 'raro-ceo', base: 'ceo', raro: true, nombre: 'Figura del CEO sin maletín', franquicia: 'oficina', coste: 24, precio: 100, molde: 0, demanda: 4, desde: 3,
    texto: 'Hacienda le ha embargado el maletín. Solo hay unas pocas en el mundo.' },
]);
TY.TODOS = TY.congela([...TY.JUGUETES, ...TY.RAROS]);

;
// Fans of Toys · datos · MINIJUEGOS: el nombre, lo que hay que hacer y qué bonus da cada uno de los tres minijuegos del mes. `clave` es el
// efecto de TY.Minijuegos.efecto que sube con la nota: el texto del bonus lleva {n} (el porcentaje).
'use strict';
TY.MINIJUEGOS = TY.congela({
  calidad: { nombre: 'Control de calidad', clave: 'precio', premio: 'Precio de venta +{n}%',
    texto: 'Toca los juguetes rotos antes de que lleguen al final de la cinta. Los rotos llevan una raya roja. No toques los buenos.' },
  prensa: { nombre: 'La prensa', clave: 'unidades', premio: 'Unidades gratis +{n}%',
    texto: 'Mantén pulsado para cargar la prensa y suelta cuando la barra esté en la zona verde. Son tres golpes.' },
  likes: { nombre: 'Likes del chat', clave: 'demanda', premio: 'Ventas esperadas +{n}%',
    texto: 'Toca los likes y los mensajes del chat antes de que caigan. Los SPAM en rojo te quitan puntos.' },
});

;
// Fans of Toys · datos · TUTORIAL: los pasos del tutorial guiado de la primera partida. Cada pantalla tiene su lista; `objetivo` es el
// selector de lo que se ilumina (null = el globo sale en el centro). Textos en español: su inglés, en idioma/en-tutorial.js.
'use strict';
TY.TUTORIAL = TY.congela({
  mejora: [
    { objetivo: null, titulo: 'Bienvenido a la fábrica', texto: 'Llevas la fábrica de juguetes de Microblizz durante un año. Cada mes decides qué fabricar, a qué precio y cuánto lo anuncias. Te lo enseño rápido.' },
    { objetivo: '.ty-carta-mejora', titulo: 'Tu primer fichaje', texto: 'Elige a un ejecutivo. Cada uno cambia una regla durante todo el año. Lee lo que hace y ficha al que más te guste.' },
  ],
  fabrica: [
    { objetivo: '.ty-meta', titulo: 'La meta', texto: 'Arriba ves el mes, tu dinero y la meta. Cada 3 meses el consejo pide un beneficio mínimo. Si no llegas, te despiden. Si llegas, fichas a alguien nuevo.' },
    { objetivo: '.ty-mano', titulo: 'Elige un juguete', texto: 'Toca una carta para elegir qué fabricas. Ves lo que cuesta hacer cada uno y a cuánto se vende. El molde se paga solo la primera vez.' },
    { objetivo: '.ty-f-cantidad', titulo: 'Cuántos fabricas', texto: 'Más cantidad cuesta más. Lo que sobra se queda en el almacén y te cuesta dinero cada mes.' },
    { objetivo: '.ty-f-precio', titulo: 'A qué precio', texto: 'Caro: ganas más por cada uno, pero se vende menos. Barato: se vende mucho, pero ganas poco por cada uno.' },
    { objetivo: '.ty-f-publicidad', titulo: 'Publicidad', texto: 'Anunciarte cuesta dinero, pero la gente quiere más juguetes. Al principio no hace falta.' },
    { objetivo: '.ty-resumen', titulo: 'La previsión', texto: 'Aquí ves lo que vas a gastar y cuántas ventas se esperan. Fabrica algo parecido: ni te quedes corto ni te sobre.' },
    { objetivo: '#ty-producir', titulo: 'A producir', texto: 'Al pulsar sale un minijuego rápido: si lo haces bien, ese mes ganas un bonus. Si no te apetece, lo puedes saltar.' },
  ],
  resultado: [
    { objetivo: '.ty-cuenta', titulo: 'Las ventas', texto: 'Vendidas por precio son los ingresos. Si la gente quería más de lo que fabricaste, te quedaste corto. Si quería menos, te sobraron.' },
    { objetivo: '.ty-beneficio', titulo: 'El beneficio', texto: 'Ingresos menos gastos es el beneficio del mes. Se suma a la meta del trimestre: míralo en la barra de arriba.' },
    { objetivo: null, titulo: 'Ya sabes jugar', texto: 'En diciembre se vende el triple y a veces salen noticias con decisiones. Si vendes mucho un juguete, tendrá edición dorada para tu vitrina. Suerte, director.' },
  ],
});

;
// Fans of Toys · datos · MEJORAS: los ejecutivos y las políticas de empresa que se eligen al empezar y al pasar cada trimestre. Cada una
// cambia una regla con su `efecto` (las claves, en dominio/reglas.js). `desde` es el nivel de la cuenta en que aparece.
// Nombres y frases en español: su inglés, en idioma/en.js. Cifras de partida (tarea #259).
'use strict';
TY.MEJORAS = TY.congela([
  { id: 'becario-marketing', nombre: 'Becario de marketing', texto: 'La publicidad cuesta la mitad. 1 de cada 10 veces publica algo vergonzoso y no sirve de nada.', efecto: { publicidadCoste: 0.5, publicidadFallo: 0.1 }, desde: 0 },
  { id: 'contable', nombre: 'Contable creativo', texto: 'El almacén no cuesta nada. No preguntes dónde guarda las cajas.', efecto: { almacenCoste: 0 }, desde: 0 },
  { id: 'ingeniera', nombre: 'Ingeniera de moldes', texto: 'Los moldes cuestan la mitad. Los hace con las sobras de los anteriores.', efecto: { moldeCoste: 0.5 }, desde: 0 },
  { id: 'comercial', nombre: 'Comercial sin vergüenza', texto: 'A precio caro pierdes menos clientes. Dice que es «exclusivo».', efecto: { caroDemanda: 0.8 }, desde: 0 },
  { id: 'ofertas', nombre: 'Reina de las ofertas', texto: 'A precio barato vendes todavía más. Sus carteles se ven desde el espacio.', efecto: { baratoDemanda: 1.9 }, desde: 0 },
  { id: 'influencer', nombre: 'Influencer en nómina', texto: 'Todo se vende un 15 % más. Cobra en figuras exclusivas.', efecto: { demanda: 1.15 }, desde: 0 },
  { id: 'turbo', nombre: 'Fábrica turbo', texto: 'Cada unidad cuesta un 20 % menos. El botón de pausa ha desaparecido.', efecto: { costeUnidad: 0.8 }, desde: 0 },
  { id: 'outlet', nombre: 'Outlet de la Torre', texto: 'Lo que sobra cada mes se liquida y recuperas la mitad de lo que costó. El almacén queda vacío.', efecto: { liquidacion: 0.5 }, desde: 0 },
  { id: 'estudio', nombre: 'Estudio de mercado', texto: 'La suerte ya no juega en tu contra: la demanda nunca baja de lo previsto.', efecto: { azarMinimo: 0 }, desde: 0 },
  { id: 'coleccionista', nombre: 'Edición de coleccionista', texto: 'Los juguetes de molde caro se venden un 25 % más caros. Llevan un número de serie pintado a mano.', efecto: { precioLujo: 1.25 }, desde: 1 },
  { id: 'fan', nombre: 'Fan número uno', texto: 'La franquicia de moda vende el doble en vez de la mitad más. Ha fundado tres foros.', efecto: { moda: 2 }, desde: 1 },
  { id: 'abogados', nombre: 'Bufete de la planta 40', texto: 'Las multas y los sustos de las noticias cuestan la mitad.', efecto: { eventoCoste: 0.5 }, desde: 2 },
  { id: 'navidad', nombre: 'Navidad todo el año', texto: 'Ningún mes es flojo: los villancicos suenan desde enero.', efecto: { mesMinimo: 1 }, desde: 3 },
]);

;
// Fans of Toys · datos · NOTICIAS: lo que puede pasar un mes. Unas solo cambian el mes (`efecto`); otras piden elegir entre dos
// `opciones`, cada una con sus `resultados` posibles (p = probabilidad; suman 1). Las claves de `efecto`, en dominio/noticias.js.
// `real` cuenta el caso de verdad en que se inspira (fuentes: investigación de la tarea #259). Textos en español; su inglés, en idioma/en-noticias.js.
'use strict';
TY.NOTICIAS = TY.congela([
  { id: 'fiebre', titulo: 'Fiebre en los patios', texto: 'Los niños solo hablan de un juguete. Este mes ese se vende mucho más.',
    real: 'En 1996 nadie encontraba un muñeco que se reía con cosquillas y se revendía carísimo.', efecto: { demandaOferta: 1.7 } },
  { id: 'feria', titulo: 'Feria del Juguete', texto: 'Las grandes cadenas han visto tus prototipos y se fían. Todo se vende un poco más.',
    real: 'Las tiendas eligen los juguetes de Navidad en ferias que se celebran en febrero.', efecto: { demanda: 1.25 } },
  { id: 'peleas', titulo: 'Peleas en el centro comercial', texto: 'Dos padres se han peleado por tu juguete y ha salido en la tele. Publicidad gratis, pero llega una multa.',
    real: 'En 1983 hubo peleas en las tiendas por unos muñecos con cara de repollo.', efecto: { demanda: 1.4, multaFija: 35 } },
  { id: 'barco', titulo: 'Barco atascado', texto: 'Un barco cruzado en un canal retrasa el plástico. Fabricar cuesta un 30 % más este mes.',
    real: 'Un solo barco atascado puede parar medio comercio del mundo durante días.', efecto: { costeUnidad: 1.3 } },
  { id: 'monstruito', titulo: 'El monstruito ya no mola', texto: 'La moda del trimestre se enfría de golpe. Este mes no cuenta.',
    real: 'Una empresa vivía de un solo muñeco de moda y, cuando se pasó, cayeron sus ventas.', efecto: { sinModa: true } },
  { id: 'vitrina', titulo: 'Adultos con vitrina', texto: 'Los coleccionistas adultos compran todo lo caro para no abrirlo nunca. Los juguetes caros se venden más.',
    real: 'En 2025 los coleccionables fueron lo que más creció en las jugueterías de Estados Unidos.', efecto: { demandaLujo: 1.6 } },
  { id: 'rebaja', titulo: 'Rebaja diabólica', texto: 'La tienda oficial lo rebaja todo a 6,66. Este mes el precio barato arrasa.',
    real: 'Una tienda oficial rebajó la figura de un duende del tesoro justo a 6,66.', efecto: { baratoDemanda: 2.1 } },
  { id: 'url', titulo: 'La web equivocada', texto: 'La imprenta ha puesto en las cajas la dirección de una web que no es la tuya. Y no es para niños.',
    real: 'Pasó en 2024 con unas muñecas de una película: las cajas con el error se revendieron como rarezas.',
    opciones: [
      { texto: 'Retirar las cajas', resultados: [{ p: 1, efecto: { multa: 0.1 }, nota: 'Pagas la retirada y aquí no ha pasado nada.' }] },
      { texto: 'Venderlas como rareza', resultados: [
        { p: 0.5, efecto: { demanda: 1.5 }, nota: 'Los coleccionistas se las quitan de las manos.' },
        { p: 0.5, efecto: { multa: 0.22 }, nota: 'Sale en las noticias. La multa es de las que duelen.' }] },
    ] },
  { id: 'piratas', titulo: 'Copias pirata', texto: 'En el mercadillo venden copias de tus juguetes con un ojo más grande que el otro.',
    real: 'Un juego de crear videojuegos castigaba con piratería a quien lo jugaba pirateado.',
    opciones: [
      { texto: 'Avisarles con educación', resultados: [{ p: 1, efecto: { demanda: 0.88 }, nota: 'Te contestan con otro muñeco pirata. Vendes un poco menos.' }] },
      { texto: 'Mandar a los abogados', resultados: [{ p: 1, efecto: { multaFija: 45, demanda: 1.12 }, nota: 'Los abogados cobran, pero el mercadillo se queda sin copias.' }] },
    ] },
  { id: 'iman', titulo: 'El imán peligroso', texto: 'Seguridad avisa: una pieza con imán de un juguete del almacén se suelta demasiado fácil.',
    real: 'Los imanes pequeños de los juguetes han llevado a miles de niños a urgencias.',
    opciones: [
      { texto: 'Retirar lo del almacén', resultados: [{ p: 1, efecto: { pierdeStock: true }, nota: 'Vacías el almacén. Duele, pero duermes tranquilo.' }] },
      { texto: 'Mirar para otro lado', resultados: [
        { p: 0.65, efecto: {}, nota: 'Esta vez no pasa nada. Esta vez.' },
        { p: 0.35, efecto: { multa: 0.3, pierdeStock: true }, nota: 'Retirada obligatoria y multa. Seguridad te mira con cara de «te lo dije».' }] },
    ] },
  { id: 'merch', titulo: 'Merch antes que el juego', texto: 'Marketing quiere anunciar la figura de un personaje de un juego que todavía no existe.',
    real: 'Más de una vez se han vendido los muñecos antes de que saliera el juego.',
    opciones: [
      { texto: 'Anunciarla ya', resultados: [{ p: 1, efecto: { demanda: 1.35, resaca: 0.8 }, nota: 'Este mes vuela. El mes que viene preguntarán por el juego.' }] },
      { texto: 'Esperar al juego', resultados: [{ p: 1, efecto: {}, nota: 'Marketing suspira. No pasa nada.' }] },
    ] },
]);

;
// Fans of Toys · datos · FRASES: las reseñas de los clientes, el chat de los fans y los correos del CEO, por cómo ha ido el mes
// (agotado, sobra, caro, barato o normal). {juguete} se cambia por el nombre del juguete. En español; su inglés, en idioma/en-frases.js.
'use strict';
TY.FRASES = TY.congela({
  resena: {
    agotado: ['Fui a tres tiendas a por {juguete} y solo quedaba el cartel.', 'Mi hija quiere {juguete}. Yo quiero saber dónde lo esconden.', 'Agotado otra vez. Empiezo a pensar que {juguete} no existe.'],
    sobra: ['Había tantos {juguete} en la estantería que pensé que eran la estantería.', 'Me regalaron dos {juguete} por comprar pan.', 'En la tienda me pidieron por favor que me llevara otro {juguete}.'],
    caro: ['{juguete} es precioso. Lo sé porque lo miro desde fuera del escaparate.', 'He pedido un préstamo para {juguete}. El banco se ha reído.', 'A ese precio espero que {juguete} recoja la habitación solo.'],
    barato: ['Tan barato que compré {juguete} para toda la clase.', 'Con lo que cuesta {juguete} ya no regalo calcetines.', 'Compré {juguete} con las monedas del sofá.'],
    normal: ['{juguete} llegó entero. Cinco estrellas.', 'Mi hijo no suelta {juguete} ni para dormir.', 'Buen juguete. El perro opina lo mismo y ya no tiene orejas.'],
  },
  chat: {
    agotado: ['SIN STOCK?? Microblizz haciendo de Microblizz', 'lo vi en reventa por el triple, gracias por nada', 'alguien me cambia uno por mi hermano pequeño'],
    sobra: ['han fabricado uno para cada habitante del planeta', 'los usan de relleno en las cajas de otros juguetes', 'mi tienda los regala con el tique'],
    caro: ['trae el juego dentro o que', 'precio de coleccionista, plástico de mercadillo', 'he vendido la consola para comprarlo. espera'],
    barato: ['a este precio me llevo doce', 'por fin algo de Microblizz que puedo pagar', 'huele a liquidación y me encanta'],
    normal: ['pues no está mal, que rabia', 'lo tengo en la mesa y me juzga', 'compra aprobada por mi gato'],
  },
  usuarios: ['xX_Fan_Xx', 'LolaEsMiJefa', 'becario_23', 'CrazyBunnyOficial_no', 'SoporteNivel0', 'PixelPaco', 'AbuelaGamer', 'elquepagaelpase'],
  ceo: {
    bien: ['Buen mes. No te acostumbres: la meta sube.', 'El consejo ha sonreído. Fue raro para todos.', 'Sigue así y te subo de planta. De sueldo ya veremos.'],
    mal: ['He visto los números. Los números también me han visto a mí.', 'El almacén no es un museo.', 'Te recuerdo que tu silla tiene ruedas por algo.'],
  },
});

;
// Fans of Toys · dominio · AZAR: el dominio no tira dados por su cuenta. TY.azar(estado) da un generador que, con el mismo número de
// partida, repite siempre la misma serie; `estado()` devuelve por dónde va, para guardarlo en la partida y seguir después.
'use strict';
TY.azar = semilla => {
  let a = semilla >>> 0;
  const uno = () => {   // un número en [0, 1) (mulberry32)
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const elige = lista => lista[Math.floor(uno() * lista.length)];
  return {
    uno, elige,
    estado: () => a >>> 0,
    entre: (min, max) => min + uno() * (max - min),
    pasa: probabilidad => uno() < probabilidad,
    // `cuantos` elementos distintos de la lista, en orden de salida
    varios(lista, cuantos) {
      const resto = lista.slice(), salen = [];
      while (resto.length && salen.length < cuantos) salen.push(resto.splice(Math.floor(uno() * resto.length), 1)[0]);
      return salen;
    },
    // uno de una lista de { p }, según su probabilidad
    segun(lista) {
      let tirada = uno();
      for (const cosa of lista) { tirada -= cosa.p; if (tirada < 0) return cosa; }
      return lista[lista.length - 1];
    },
  };
};

;
// Fans of Toys · dominio · REGLAS DEL MES: junta en una sola ficha lo que cambian las mejoras elegidas y la noticia del mes.
// Cada clave se combina a su manera (TY.Reglas.COMBINA): `por` multiplica, `pon` se queda con el último valor, `mas` suma y `max` el mayor.
// Lo que no toca nadie vale lo de TY.Reglas.BASE. Puro: no lee AJUSTES ni el reloj.
'use strict';
TY.Reglas = (() => {
  const BASE = { demanda: 1, costeUnidad: 1, precioLujo: 1, moldeCoste: 1, publicidadCoste: 1, publicidadFallo: 0, almacenCoste: 1, caroDemanda: null,
    baratoDemanda: null, moda: null, mesMinimo: 0, liquidacion: 0, eventoCoste: 1, azarMinimo: -1, demandaLujo: 1, sinModa: false };
  const COMBINA = { demanda: 'por', costeUnidad: 'por', precioLujo: 'por', moldeCoste: 'por', publicidadCoste: 'por', almacenCoste: 'por', eventoCoste: 'por',
    demandaLujo: 'por', publicidadFallo: 'mas', caroDemanda: 'max', baratoDemanda: 'max', moda: 'max', mesMinimo: 'max', liquidacion: 'max', azarMinimo: 'max', sinModa: 'pon' };
  const COMO = {
    por: (a, b) => a * b,
    mas: (a, b) => a + b,
    max: (a, b) => (a === null ? b : Math.max(a, b)),
    pon: (a, b) => b,
  };
  const suma = (ficha, efecto) => {
    for (const clave of Object.keys(efecto)) if (COMBINA[clave]) ficha[clave] = COMO[COMBINA[clave]](ficha[clave], efecto[clave]);
    return ficha;
  };
  return {
    BASE, COMBINA,
    // la ficha del mes: las mejoras de la partida (por id, buscadas en `mejoras`) y lo que la noticia cambia este mes
    delMes(partida, mejoras) {
      const ficha = { ...BASE };
      for (const id of partida.mejoras) { const m = mejoras.find(x => x.id === id); if (m) suma(ficha, m.efecto); }
      return suma(ficha, partida.efectosMes || {});
    },
  };
})();

;
// Fans of Toys · dominio · MINIJUEGOS: lo que no necesita pantalla de los tres minijuegos del mes. Cuál toca cada mes, cómo se valida
// y qué efecto tiene el bonus que se saca (la nota va de 0 a 1), el escenario de cada uno (qué sale y cuándo, siempre igual con el mismo
// número) y cómo se puntúa lo que hizo el jugador. Puro: la pantalla (adaptadores/minijuego-*.js) solo pinta el escenario y cuenta toques.
'use strict';
TY.Minijuegos = (() => {
  const redondea = n => Math.round(n * 100) / 100;
  const limita = n => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
  const SIN_EFECTO = TY.congela({ precio: 1, unidades: 0, demanda: 1 });

  // uno por mes, siempre en el mismo orden
  const tipoDelMes = (partida, reglas) => reglas.minijuegos.orden[Math.max(0, partida.mes) % reglas.minijuegos.orden.length];

  // el bonus es opcional (null = minijuego saltado); si viene, su tipo existe y su nota queda entre 0 y 1
  const valida = (bonus, reglas) => {
    if (bonus === undefined || bonus === null) return TY.ok(null);
    if (typeof bonus !== 'object' || !reglas.minijuegos.orden.includes(bonus.tipo) || !Number.isFinite(bonus.nota)) return TY.error('bonus-no-valido', { bonus });
    return TY.ok({ tipo: bonus.tipo, nota: redondea(limita(bonus.nota)) });
  };

  // lo que cambia el bonus: el precio de venta (x), las unidades gratis (% del lote) y la demanda (x)
  const efecto = (bonus, reglas) => {
    if (!bonus) return SIN_EFECTO;
    const r = reglas.minijuegos[bonus.tipo];
    return { precio: 1 + (r.precio || 0) * bonus.nota, unidades: (r.unidades || 0) * bonus.nota, demanda: 1 + (r.demanda || 0) * bonus.nota };
  };

  // Control de calidad: doce piezas por la cinta, cinco rotas
  const calidad = azar => {
    const total = 12, rotas = new Set(azar.varios([...Array(total).keys()], 5));
    const piezas = Array.from({ length: total }, (_, i) => ({ t: Math.round(i * 700 + azar.entre(0, 200)), malo: rotas.has(i) }));
    return { viaje: 3200, piezas, malos: rotas.size };
  };
  // La prensa: tres golpes, cada uno con la zona verde más pequeña
  const prensa = azar => ({ subida: 1400, intentos: [0.18, 0.14, 0.1].map(ancho => ({ ancho, centro: redondea(azar.entre(0.5, 0.9)) })) });
  // Likes del chat: ocho likes, tres mensajes que valen más y tres spam que restan
  const likes = azar => {
    const clases = azar.varios([...Array(8).fill('like'), ...Array(3).fill('chat'), ...Array(3).fill('spam')], 14);
    return { caida: 2400, maximo: 8 + 3 * 3, cosas: clases.map((clase, i) => ({ t: i * 620, x: redondea(azar.entre(0.08, 0.8)), clase })) };
  };
  const ESCENARIOS = { calidad, prensa, likes };
  const escenario = (tipo, semilla) => ESCENARIOS[tipo](TY.azar(semilla));

  // lo que vale un golpe de prensa: 1 si cae en el centro de la zona, 0,7 en el borde, y baja deprisa si se pasa
  const puntuaPrensa = (posicion, intento) => {
    const lejos = Math.abs(posicion - intento.centro), medio = intento.ancho / 2;
    return redondea(lejos <= medio ? 1 - 0.3 * lejos / medio : Math.max(0, 0.7 - (lejos - medio) * 3));
  };
  const PUNTOS_LIKES = { like: 1, chat: 3, spam: -2 };
  const NOTAS = {
    calidad: d => (d.malos ? (d.aciertos - d.fallos * 0.5) / d.malos : 1),
    prensa: d => (d.puntos || []).reduce((n, p) => n + p, 0) / 3,
    likes: d => d.puntos / d.maximo,
  };
  const nota = (tipo, datos) => redondea(limita(NOTAS[tipo](datos)));

  return { tipoDelMes, valida, efecto, escenario, puntuaPrensa, nota, PUNTOS_LIKES };
})();

;
// Fans of Toys · dominio · COLECCIÓN: la vitrina. Una edición dorada se gana al vender un juguete `oroVentas` veces su demanda normal
// durante un año; un raro, al fabricarlo. `hallazgos` mira un mes recién cerrado; `suma` y `lee` cuidan lo guardado en la cuenta
// ({ oro: [ids], raros: [ids] }), que no se pierde al acabar el año. Puro.
'use strict';
TY.Coleccion = (() => {
  const unicos = lista => [...new Set((Array.isArray(lista) ? lista : []).filter(x => typeof x === 'string'))];
  const lee = json => ({ oro: unicos(json && json.oro), raros: unicos(json && json.raros) });
  const suma = (coleccion, hallazgos) => ({
    oro: unicos([...coleccion.oro, ...hallazgos.filter(h => h.tipo === 'oro').map(h => h.id)]),
    raros: unicos([...coleccion.raros, ...hallazgos.filter(h => h.tipo === 'raro').map(h => h.id)]),
  });

  // las ventas del año por juguete y lo nuevo que entra en la vitrina con el mes que acaba de cerrarse
  const hallazgos = (partida, resultado, juguete, reglas) => {
    const ventas = { ...partida.ventas, [juguete.id]: (partida.ventas[juguete.id] || 0) + resultado.vendidas };
    const lista = [];
    let oro = partida.oro;
    if (!juguete.raro && !oro.includes(juguete.id) && ventas[juguete.id] >= juguete.demanda * reglas.coleccion.oroVentas) {
      oro = [...oro, juguete.id];
      lista.push({ tipo: 'oro', id: juguete.id });
    }
    if (juguete.raro && resultado.unidades > 0) lista.push({ tipo: 'raro', id: juguete.id });
    return { ventas, oro, lista };
  };
  const cuantos = coleccion => coleccion.oro.length + coleccion.raros.length;
  return { lee, suma, hallazgos, cuantos };
})();

;
// Fans of Toys · dominio · MERCADO: las cuentas de un mes. `plan` dice, sin azar, cuánto se fabricará, a qué precio y cuánto costará
// (lo que la pantalla enseña antes de producir); `demanda` dice cuántas unidades quiere la gente, con la lista de factores que la mueven
// para poder explicarla. Puro: las reglas (`ctx.reglas`) y la ficha del mes (TY.Reglas.delMes) llegan de fuera.
'use strict';
TY.Mercado = (() => {
  const trimestre = (partida, reglas) => Math.floor(partida.mes / reglas.partida.mesesPorTrimestre);
  const esLujo = (juguete, reglas) => juguete.molde >= reglas.lujo.molde;
  const esCaro = (juguete, reglas) => juguete.precio >= reglas.lujo.precio;

  // cuántas unidades tiene un lote: múltiplos de 5, y al menos 5 si se fabrica algo
  const lote = (juguete, cantidad, reglas) => {
    const factor = reglas.cantidades[cantidad].lote;
    return factor ? Math.max(5, Math.round(juguete.demanda * factor / 5) * 5) : 0;
  };

  // `bonus` (opcional) es lo que sacó el jugador en el minijuego: sube el precio o regala unidades (TY.Minijuegos.efecto)
  const plan = (partida, eleccion, ficha, ctx, bonus) => {
    const { reglas } = ctx, juguete = ctx.juguetes.find(j => j.id === eleccion.juguete), premio = TY.Minijuegos.efecto(bonus, reglas);
    const unidades = lote(juguete, eleccion.cantidad, reglas), extra = Math.round(unidades * premio.unidades);
    const costeUnidad = juguete.coste * ficha.costeUnidad;
    const produccion = Math.round(unidades * costeUnidad);
    const molde = partida.moldes.includes(juguete.id) || !unidades ? 0 : Math.round(juguete.molde * ficha.moldeCoste);
    const publicidad = Math.round(reglas.publicidad[eleccion.publicidad].coste * (trimestre(partida, reglas) + 1) * ficha.publicidadCoste);
    const precio = Math.max(1, Math.round(juguete.precio * reglas.precios[eleccion.precio].precio * (esLujo(juguete, reglas) ? ficha.precioLujo : 1) * premio.precio));
    const total = produccion + molde + publicidad;
    return { juguete, unidades, extra, produccion, molde, publicidad, precio, total, disponibles: unidades + extra + (partida.stock[juguete.id] || 0),
      puede: total <= Math.max(0, partida.dinero) || total === 0 };
  };

  // cada factor que mueve la demanda, con su nombre: la pantalla enseña los que no valen 1
  const factores = (partida, juguete, eleccion, ficha, ctx, bonus) => {
    const { reglas } = ctx, nivel = reglas.precios[eleccion.precio];
    const mejorado = { barato: ficha.baratoDemanda, caro: ficha.caroDemanda }[eleccion.precio];   // una mejora o una noticia puede subirlo, nunca bajarlo
    const deModa = juguete.franquicia === partida.moda && !ficha.sinModa;
    const premiado = partida.juguetePremiado && partida.juguetePremiado.id === juguete.id ? partida.juguetePremiado.x : 1;
    const lista = [
      { clave: 'precio', x: Math.max(nivel.demanda, mejorado ?? 0) },
      { clave: 'publicidad', x: reglas.publicidad[eleccion.publicidad].demanda },
      { clave: 'temporada', x: Math.max(reglas.partida.temporada[partida.mes], ficha.mesMinimo) },
      { clave: 'moda', x: deModa ? ficha.moda ?? reglas.partida.moda : 1 },
      { clave: 'empresa', x: ficha.demanda * (esCaro(juguete, reglas) ? ficha.demandaLujo : 1) * premiado },
      { clave: 'resaca', x: partida.resaca },
    ];
    return bonus ? [...lista, { clave: 'minijuego', x: TY.Minijuegos.efecto(bonus, reglas).demanda }] : lista;
  };

  const demanda = (partida, juguete, eleccion, ficha, azar, ctx, bonus) => {
    const lista = factores(partida, juguete, eleccion, ficha, ctx, bonus);
    const fallo = eleccion.publicidad !== 'nada' && ficha.publicidadFallo > 0 && azar.pasa(ficha.publicidadFallo);
    if (fallo) lista[1] = { clave: 'publicidad', x: 1 };
    const baile = ctx.reglas.partida.azar * (juguete.azar || 1);
    const suerte = 1 + azar.entre(Math.max(-baile, ficha.azarMinimo * baile), baile);
    const unidades = Math.max(0, Math.round(lista.reduce((n, f) => n * f.x, juguete.demanda) * suerte));
    return { unidades, factores: lista, suerte, anuncioFallido: fallo };
  };

  return { trimestre, lote, plan, demanda, factores, esLujo, esCaro };
})();

;
// Fans of Toys · dominio · NOTICIAS: sortea la noticia del mes y aplica su efecto a la partida. Claves de un efecto: las de la ficha del
// mes (TY.Reglas: demanda, costeUnidad, baratoDemanda, sinModa, demandaLujo) y además: demandaOferta (un juguete de los tres del mes
// vende más), multa (parte del dinero), multaFija (por el trimestre), pierdeStock (vacía el almacén) y resaca (la demanda del mes que
// viene). Puro: devuelve una partida nueva, no cambia la que recibe.
'use strict';
TY.Noticias = (() => {
  const MULTA_MINIMA = 20;
  const cuesta = (partida, efecto, ctx) => {
    const t = TY.Mercado.trimestre(partida, ctx.reglas) + 1;
    const rebaja = TY.Reglas.delMes({ mejoras: partida.mejoras }, ctx.mejoras).eventoCoste;
    const parte = efecto.multa ? Math.max(MULTA_MINIMA * t, Math.max(0, partida.dinero) * efecto.multa) : 0;
    return Math.round((parte + (efecto.multaFija || 0) * t) * rebaja);
  };
  return {
    // la noticia que toca este mes, o null
    sortea(partida, azar, ctx) {
      const r = ctx.reglas.partida;
      if (partida.mes < r.mesesSinEvento || !azar.pasa(r.probEvento)) return null;
      const sinStock = !Object.values(partida.stock).some(n => n > 0);
      const posibles = ctx.noticias.filter(n => n.id !== partida.noticiaAnterior && !(n.id === 'iman' && sinStock));
      return azar.elige(posibles);
    },
    // la partida con el efecto ya aplicado a este mes
    aplica(partida, efecto, azar, ctx) {
      const efectosMes = { ...partida.efectosMes };
      for (const clave of Object.keys(efecto)) if (TY.Reglas.COMBINA[clave]) efectosMes[clave] = efecto[clave];
      return {
        ...partida, efectosMes,
        juguetePremiado: efecto.demandaOferta ? { id: azar.elige(partida.oferta), x: efecto.demandaOferta } : partida.juguetePremiado,
        multaMes: partida.multaMes + cuesta(partida, efecto, ctx),
        stock: efecto.pierdeStock ? {} : partida.stock,
        resacaSiguiente: efecto.resaca || partida.resacaSiguiente,
      };
    },
  };
})();

;
// Fans of Toys · dominio · PARTIDA: un año fiscal entero. La partida es un dato sin funciones (se puede guardar tal cual) y cada jugada
// devuelve una partida nueva dentro de TY.ok, o TY.error con su nombre. Fases: director (elige la primera mejora) → [noticia] → fabrica →
// resultado → (al cerrar trimestre) mejora o fin. TY.creaJuego(ctx) recibe las reglas y los datos: { reglas, juguetes, mejoras, noticias, frases }.
// Puro: el azar sale del número guardado en la partida (TY.azar), sin reloj ni pantalla.
'use strict';
TY.creaJuego = ctx => {
  const R = ctx.reglas.partida;
  const disponibles = (lista, nivel) => lista.filter(x => x.desde <= nivel);
  const conAzar = (partida, hace) => { const azar = TY.azar(partida.azar); const nueva = hace(azar); return { ...nueva, azar: azar.estado() }; };
  const ficha = partida => TY.Reglas.delMes(partida, ctx.mejoras);
  const ELECCION_MINIMA = { cantidad: 'poca', precio: 'normal', publicidad: 'nada' };

  const ofertaMejoras = (partida, azar) => azar.varios(disponibles(ctx.mejoras, partida.nivel).filter(m => !partida.mejoras.includes(m.id)), R.ofertaMejoras).map(m => m.id);

  // tres juguetes del mes; se repite el sorteo si con el dinero que hay no se puede fabricar ninguno
  const ofertaJuguetes = (partida, azar) => {
    const todos = disponibles(ctx.juguetes, partida.nivel).filter(j => !j.raro);
    for (let intento = 0; intento < 6; intento++) {
      const oferta = azar.varios(todos, R.ofertaJuguetes).map(j => j.id);
      if (oferta.some(id => (partida.stock[id] || 0) > 0 || TY.Mercado.plan(partida, { juguete: id, ...ELECCION_MINIMA }, ficha(partida), ctx).puede)) return oferta;
    }
    return todos.slice().sort((a, b) => a.molde - b.molde).slice(0, R.ofertaJuguetes).map(j => j.id);
  };

  // a veces sale, de más, un juguete raro de edición limitada
  const conRaro = (p, azar) => {
    const C = ctx.reglas.coleccion, raros = disponibles(ctx.juguetes, p.nivel).filter(j => j.raro);
    return p.mes < C.raroDesde || !raros.length || !azar.pasa(C.raroProb) ? p : { ...p, oferta: [...p.oferta, azar.elige(raros).id] };
  };

  const abreMes = (anterior, mes) => conAzar(anterior, azar => {
    const estrena = mes % R.mesesPorTrimestre === 0;
    let p = { ...anterior, mes, fase: 'fabrica', efectosMes: {}, juguetePremiado: null, multaMes: 0, ultimo: null, ofertaMejoras: [],
      resaca: anterior.resacaSiguiente, resacaSiguiente: 1, noticiaAnterior: anterior.noticia ? anterior.noticia.id : null, noticia: null,
      beneficioTrimestre: estrena ? 0 : anterior.beneficioTrimestre };
    if (estrena) p.moda = azar.elige([...new Set(disponibles(ctx.juguetes, p.nivel).map(j => j.franquicia))]);
    p.oferta = ofertaJuguetes(p, azar);
    p = conRaro(p, azar);
    const noticia = TY.Noticias.sortea(p, azar, ctx);
    if (!noticia) return p;
    p.noticia = { id: noticia.id };
    return noticia.opciones ? { ...p, fase: 'noticia' } : TY.Noticias.aplica(p, noticia.efecto, azar, ctx);
  });

  // cómo ha ido el mes, para elegir la reseña y el chat
  const tono = (r, eleccion) => {
    if (r.demanda > r.disponibles * 1.15 && r.disponibles > 0) return 'agotado';
    if (r.sobrantes > r.vendidas) return 'sobra';
    return { caro: 'caro', barato: 'barato' }[eleccion.precio] || 'normal';
  };
  const voces = (r, eleccion, azar) => {
    const t = tono(r, eleccion), F = ctx.frases, indice = lista => Math.floor(azar.uno() * lista.length);
    return { tono: t, resena: indice(F.resena[t]),
      chat: azar.varios(F.chat[t].map((_, i) => i), 2).map(i => ({ usuario: azar.elige(F.usuarios), frase: i })),
      ceo: { tono: r.beneficio > 0 ? 'bien' : 'mal', frase: indice(F.ceo.bien) } };
  };

  const cuentas = (partida, eleccion, azar, bonus) => {
    const f = ficha(partida), plan = TY.Mercado.plan(partida, eleccion, f, ctx, bonus), j = plan.juguete;
    const d = TY.Mercado.demanda(partida, j, eleccion, f, azar, ctx, bonus);
    const vendidas = Math.min(d.unidades, plan.disponibles), sobran = plan.disponibles - vendidas;
    const liquidacion = Math.round(sobran * j.coste * f.liquidacion);
    const stock = { ...partida.stock, [j.id]: f.liquidacion > 0 ? 0 : sobran };
    const almacen = Math.round(Object.values(stock).reduce((n, u) => n + u, 0) * R.almacenPorUnidad * f.almacenCoste);
    const gastos = { produccion: plan.produccion, molde: plan.molde, publicidad: plan.publicidad, almacen, multa: partida.multaMes };
    const ingresos = vendidas * plan.precio;
    const beneficio = ingresos + liquidacion - Object.values(gastos).reduce((n, g) => n + g, 0);
    return { stock, resultado: { juguete: j.id, eleccion, unidades: plan.unidades, extra: plan.extra, disponibles: plan.disponibles, demanda: d.unidades, vendidas, sobrantes: sobran,
      precio: plan.precio, ingresos, liquidacion, gastos, beneficio, factores: d.factores, suerte: d.suerte, anuncioFallido: d.anuncioFallido } };
  };

  const cierre = partida => {
    if ((partida.mes + 1) % R.mesesPorTrimestre) return null;
    const meta = R.metas[TY.Mercado.trimestre(partida, ctx.reglas)];
    return { meta, logrado: partida.beneficioTrimestre, pasa: partida.beneficioTrimestre >= meta };
  };

  const eleccionValida = (partida, e) => !!e && partida.oferta.includes(e.juguete) && e.cantidad in ctx.reglas.cantidades
    && e.precio in ctx.reglas.precios && e.publicidad in ctx.reglas.publicidad;

  return {
    ficha,
    plan: (partida, eleccion) => TY.Mercado.plan(partida, eleccion, ficha(partida), ctx),
    minijuego: partida => TY.Minijuegos.tipoDelMes(partida, ctx.reglas),
    meta: partida => R.metas[TY.Mercado.trimestre(partida, ctx.reglas)],
    trimestre: partida => TY.Mercado.trimestre(partida, ctx.reglas),

    nueva({ semilla, nivel = 0 }) {
      const base = { v: 1, azar: semilla >>> 0, nivel: Math.max(0, Math.min(ctx.reglas.nivelMaximo, nivel | 0)), fase: 'director', mes: -1, dinero: R.dineroInicial,
        stock: {}, moldes: [], mejoras: [], moda: null, oferta: [], ofertaMejoras: [], noticia: null, noticiaAnterior: null, efectosMes: {}, juguetePremiado: null,
        multaMes: 0, resaca: 1, resacaSiguiente: 1, beneficioTrimestre: 0, beneficioTotal: 0, historial: [], ultimo: null, fin: null, ventas: {}, oro: [] };
      return conAzar(base, azar => ({ ...base, ofertaMejoras: ofertaMejoras(base, azar) }));
    },

    eligeMejora(partida, id) {
      if (partida.fase !== 'director' && partida.fase !== 'mejora') return TY.error('fuera-de-fase', { fase: partida.fase });
      if (!partida.ofertaMejoras.includes(id)) return TY.error('mejora-no-ofrecida', { id });
      return TY.ok(abreMes({ ...partida, mejoras: [...partida.mejoras, id] }, partida.mes + 1));
    },

    decideNoticia(partida, indice) {
      if (partida.fase !== 'noticia') return TY.error('fuera-de-fase', { fase: partida.fase });
      const noticia = ctx.noticias.find(n => n.id === partida.noticia.id), opcion = noticia.opciones[indice];
      if (!opcion) return TY.error('opcion-no-existe', { indice });
      return TY.ok(conAzar(partida, azar => {
        const sale = azar.segun(opcion.resultados);
        return { ...TY.Noticias.aplica(partida, sale.efecto, azar, ctx), fase: 'fabrica',
          noticia: { id: noticia.id, opcion: indice, resultado: opcion.resultados.indexOf(sale) } };
      }));
    },

    // `bonus` (opcional): { tipo, nota } del minijuego del mes; null o sin él, el mes se juega sin bonus
    produce(partida, eleccion, bonus) {
      if (partida.fase !== 'fabrica') return TY.error('fuera-de-fase', { fase: partida.fase });
      if (!eleccionValida(partida, eleccion)) return TY.error('eleccion-no-valida', { eleccion });
      const premio = TY.Minijuegos.valida(bonus, ctx.reglas);
      if (!premio.ok) return premio;
      if (!TY.Mercado.plan(partida, eleccion, ficha(partida), ctx).puede) return TY.error('sin-dinero');
      return TY.ok(conAzar(partida, azar => {
        const { stock, resultado } = cuentas(partida, eleccion, azar, premio.valor);
        const hallazgos = TY.Coleccion.hallazgos(partida, resultado, ctx.juguetes.find(x => x.id === resultado.juguete), ctx.reglas);
        const p = { ...partida, fase: 'resultado', stock, dinero: partida.dinero + resultado.beneficio, ventas: hallazgos.ventas, oro: hallazgos.oro,
          moldes: resultado.unidades ? [...new Set([...partida.moldes, resultado.juguete])] : partida.moldes,
          beneficioTrimestre: partida.beneficioTrimestre + resultado.beneficio, beneficioTotal: partida.beneficioTotal + resultado.beneficio,
          historial: [...partida.historial, resultado.beneficio] };
        return { ...p, ultimo: { ...resultado, bonus: premio.valor, coleccion: hallazgos.lista, voces: voces(resultado, eleccion, azar), cierre: cierre(p) } };
      }));
    },

    sigue(partida) {
      if (partida.fase !== 'resultado') return TY.error('fuera-de-fase', { fase: partida.fase });
      const c = partida.ultimo.cierre, t = TY.Mercado.trimestre(partida, ctx.reglas);
      if (!c) return TY.ok(abreMes(partida, partida.mes + 1));
      if (!c.pasa) return TY.ok({ ...partida, fase: 'fin', fin: { tipo: 'despedido', trimestres: t } });
      if (partida.mes + 1 >= R.meses) return TY.ok({ ...partida, fase: 'fin', fin: { tipo: 'ascendido', trimestres: t + 1 } });
      const oferta = conAzar(partida, azar => ({ ...partida, fase: 'mejora', ofertaMejoras: ofertaMejoras(partida, azar) }));
      return TY.ok(oferta.ofertaMejoras.length ? oferta : abreMes(partida, partida.mes + 1));
    },
  };
};

;
// Fans of Toys · aplicación · SESIÓN: la partida en curso y los récords, y la única puerta para guardarlos. Las pantallas llaman a
// sesion.eligeMejora, decideNoticia, produce y sigue: cada una pasa la jugada al dominio (TY.creaJuego), se queda con la partida nueva,
// apunta el récord si el año ha terminado y guarda. Puertos: almacen { carga() → json | null, guarda(json) }, juego y semilla() → número.
// Lo guardado: { v: 1, nivel, partidas, victorias, record, coleccion: { oro, raros }, tutorialVisto, partida | null }. La colección y el tutorial
// son de la cuenta (no de la partida): no se pierden al acabar el año.
'use strict';
TY.creaSesion = ({ almacen, juego, semilla, nivelMaximo }) => {
  const numero = (n, defecto = 0) => (Number.isFinite(n) ? n : defecto);
  // una partida guardada antes de la vitrina no trae sus ventas ni sus dorados: se le ponen vacíos
  const partidaValida = p => !!p && p.v === 1 && typeof p.fase === 'string' && Array.isArray(p.mejoras) && Array.isArray(p.oferta) ? { ventas: {}, oro: [], ...p } : null;
  const lee = json => {
    const j = json && json.v === 1 ? json : {};
    return { v: 1, nivel: Math.max(0, Math.min(nivelMaximo, numero(j.nivel) | 0)), partidas: numero(j.partidas), victorias: numero(j.victorias),
      record: numero(j.record, null), coleccion: TY.Coleccion.lee(j.coleccion), tutorialVisto: j.tutorialVisto === true, partida: partidaValida(j.partida) };
  };
  let datos = lee(almacen.carga());
  const guarda = () => almacen.guarda(datos);

  // al terminar un año: cuenta la partida, sube el nivel si se ha llegado más lejos y apunta el récord
  const apunta = partida => {
    const antes = { nivel: datos.nivel, record: datos.record };
    datos = { ...datos, partidas: datos.partidas + 1, victorias: datos.victorias + (partida.fin.tipo === 'ascendido' ? 1 : 0),
      nivel: Math.max(datos.nivel, Math.min(nivelMaximo, partida.fin.trimestres)), record: Math.max(datos.record ?? -Infinity, partida.beneficioTotal) };
    return { nivelAntes: antes.nivel, nivel: datos.nivel, esRecord: antes.record === null || partida.beneficioTotal > antes.record };
  };
  let cierre = null;   // lo que cambió al terminar la última partida (para la pantalla del final)

  const juega = resultado => {
    if (!resultado.ok) return resultado;
    const partida = resultado.valor;
    if (partida.fase === 'fin') cierre = apunta(partida);
    datos = { ...datos, partida };
    if (partida.fase === 'resultado') datos = { ...datos, coleccion: TY.Coleccion.suma(datos.coleccion, partida.ultimo.coleccion || []) };
    guarda();
    return resultado;
  };

  return {
    get partida() { return datos.partida; },
    get datos() { return datos; },
    get cierre() { return cierre; },
    enCurso: () => !!datos.partida && datos.partida.fase !== 'fin',
    empieza() { cierre = null; datos = { ...datos, partida: juego.nueva({ semilla: semilla(), nivel: datos.nivel }) }; guarda(); return datos.partida; },
    eligeMejora: id => juega(juego.eligeMejora(datos.partida, id)),
    decideNoticia: indice => juega(juego.decideNoticia(datos.partida, indice)),
    produce: (eleccion, bonus) => juega(juego.produce(datos.partida, eleccion, bonus)),
    marcaTutorial(visto) { datos = { ...datos, tutorialVisto: visto === true }; guarda(); },
    sigue: () => juega(juego.sigue(datos.partida)),
    abandona() { datos = { ...datos, partida: null }; guarda(); },
    borra() { datos = lee(null); cierre = null; guarda(); },
  };
};

;
// Fans Of · La serie: las canciones. Están escritas como partituras (no hay archivos de sonido): el motor de música las toca nota a nota.
// Una por facción, la del menú, una por jefe y las dos del final de la partida. Un juego puede añadir las suyas con Object.assign(TRACKS, {…}).
'use strict';
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11], wt: [0, 2, 4, 6, 8, 10],
  // dórica (cuento antiguo), lidia (sueño, flotar), mixolidia (folk), pentatónica mayor y hirajoshi (Japón): las canciones de los mundos de Pop (ADR 299)
  dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9], hira: [0, 2, 3, 7, 8] };
// "4 - . 2" -> [{ s: 0, v: 4, n: 2 }, { s: 3, v: 2, n: 1 }]   (s = step 0-15, n = length in steps; "-" holds, "." rests, "?" = random note)
function mseq(str) {
  const out = [];
  str.trim().split(/\s+/).forEach((t, i) => {
    if (t === '-') { if (out.length) out[out.length - 1].n++; }
    else if (t !== '.') out.push({ s: i, v: t === '?' ? '?' : (isNaN(+t) ? t : +t), n: 1 });
  });
  return out;
}
const TRACKS = (() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  const T = {
    // música de espera de Microblizz: ascensor, jazz suave, nada que ver con el caos de ahí abajo
    menu: mk({
      bpm: 92, tonic: 53, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.34, lp: 1600, att: 0.25 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . . . r . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.36, gate: 0.9, min: 0.9, oct: 7, up: 0, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // Animales Locos: dibujos animados, saltarín
    animales: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'square', vol: 0.16, lp: 1200, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . o . r . o . r . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
      lead: { wave: 'square', vol: 0.2, gate: 0.55, lp: 4000, oct: 7, up: 7, seq: [
        '4 . 4 2 . 0 . 2 4 - . . 7 . 4 .',
        '6 . 6 4 . 1 . 4 6 - . . 8 . 6 .',
        '5 . 7 5 . 2 . 5 7 - . . 9 . 7 .',
        '5 . 3 5 . 7 . 5 7 8 9 8 7 5 4 2'] } }),
    // No-Muertos: lento, gótico, campanas de caja de música
    nomuertos: mk({
      bpm: 78, tonic: 45, scale: 'min', prog: [0, 5, 3, 4], dv: 0.8,
      pad: { wave: 'sawtooth', vol: 0.28, lp: 700, att: 0.5 },
      bass: { wave: 'triangle', vol: 0.8, oct: 0, seq: 'r - - - - - - - o . . . r . . .' },
      drums: { k: 'x.......x.x.....', t: '........x.......' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.5, min: 1.2, oct: 14, up: 0, seq: [
        '4 . . . 2 . . . 0 . . . 2 . . .',
        '5 . . . 7 . . . 5 . . . 4 . . .',
        '7 . . . 5 . . . 3 . . . 5 . . .',
        '8 . . . 6 . . . 4 . . . 6 . 7 .'] } }),
    // Streamers: pop de directo, bombo a negro y palmas
    streamers: mk({
      bpm: 124, tonic: 50, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 2200, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 600, seq: '. . r . . . r . . . r . . . r .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 3000, oct: 0, gate: 0.5, seq: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 1' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 9, lp: 3500, gate: 0.8, oct: 7, up: 0, seq: [
        '2 . 4 . 7 - - . 4 . 2 . 4 - . .',
        '6 . 4 . 6 . 8 - . . 6 . 4 . 2 .',
        '5 . 7 . 9 - - . 7 . 5 . 7 - . .',
        '5 . 7 . 10 - - . 9 . 7 . 5 . 3 .'] } }),
    // Héroes: fanfarria épica, marcha y trompetas
    heroes: mk({
      bpm: 100, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1400, att: 0.25 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . . r . . r . r . . r . . . .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x.x.', t: '..............x.' },
      lead: { wave: 'sawtooth', vol: 0.22, det: 7, lp: 3000, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - . 0 . 4 - - 7 - - - 4 - . .',
        '3 - . 3 . 7 - - 10 - - - 7 - . .',
        '4 - . 4 . 8 - - 11 - - - 8 - 6 .',
        '7 - - - 4 - 7 - 9 - 8 - 7 - - -'] } }),
    // Ciberpunks: synthwave, bajo pulsante y arpegio
    ciber: mk({
      bpm: 112, tonic: 45, scale: 'min', prog: [0, 0, 6, 5], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.13, lp: 900, att: 0.3 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, oct: 0, seq: 'r r . r r . r . r r . r r . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 2500, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 10, lp: 2200, gate: 0.95, oct: 14, up: 0, seq: [
        '4 - - . 2 . 0 . 2 - - - . . . .',
        '4 - - . 7 - 6 - 4 - . . . . . .',
        '6 - - . 4 . 3 . 4 - - - . . 1 .',
        '5 - - . 7 - 9 - 7 - 5 - 4 - . .'] } }),
    // Memes: rápido, raro y con notas al azar (RNG)
    memes: mk({
      bpm: 140, tonic: 55, scale: 'maj', prog: [0, 3, 4, 3], swing: 0.05, dv: 1,
      pad: { wave: 'square', vol: 0.12, lp: 1500, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 900, seq: 'r . r . o . r . r . r . o . f .' },
      drums: { k: 'x..x..x...x.x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.19, lp: 3500, gate: 0.6, oct: 7, up: 7, seq: [
        '4 . 4 . ? . 7 - . ? . 4 . ? . 2',
        '3 . 3 . ? . 5 - . ? . 3 . ? . 7',
        '4 . 4 . ? . 6 - . ? . 4 . ? . 8',
        '3 . ? . 5 . ? . 7 . ? . 5 . ? .'] } }),
    // Jefes (y CEO de Microblizz): amenaza corporativa
    boss: mk({
      bpm: 150, tonic: 40, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: 'r r . r r . r r . r r . r . r r' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2800, gate: 0.85, oct: 14, up: 0, seq: [
        '0 . 0 . 1 - 0 . . . 3 - 1 . 0 .',
        '1 . 1 . 2 - 1 . . . 4 - 2 . 1 .',
        '0 . 0 . 1 - 0 . . . 5 - 3 . 1 .',
        '6 . 6 . 5 - 6 . . . 4 - 3 - 2 .'] } }),
    // ---- un tema por jefe de mundo (v0.9.8) ----
    // Mundo 1, SurvivalBot: robot corporativo con tecleo de oficina
    boss0: mk({
      bpm: 128, tonic: 45, scale: 'min', prog: [0, 5, 6, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 900, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 3000, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 . 4 .',
        '5 . 7 . 9 . 7 . 5 . 9 . 12 . 9 .',
        '6 . 8 . 10 . 8 . 6 . 10 . 13 . 10 .',
        '4 . 6 . 8 . 6 . 4 . 8 . 11 . 7 -'] } }),
    // Mundo 2, NecroLord corrupto: órgano de catedral en menor armónica
    boss1: mk({
      bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.2, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, seq: 'r - - - r - - - r - - - o - r -' },
      drums: { k: 'x.......x.......', t: '....x.......x.x.' },
      lead: { wave: 'square', vol: 0.16, det: 5, lp: 2200, gate: 0.95, oct: 7, up: 0, seq: [
        '7 - - - 6 - 7 - 9 - - - 7 - 4 -',
        '5 - - - 7 - 9 - 12 - - - 9 - 7 -',
        '3 - - - 5 - 7 - 10 - - - 8 - 7 -',
        '4 - - - 6 - 8 - 11 - - - 10 - 8 -'] } }),
    // Mundo 3, StreamKing corrupto: EDM de directo patrocinado con fallos (notas al azar)
    boss2: mk({
      bpm: 128, tonic: 47, scale: 'min', prog: [0, 5, 2, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: '. . r . . . r . . . r . . . r r' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '......x.......x.', o: '..x.......x.....' },
      arp: { wave: 'square', vol: 0.09, lp: 3200, oct: 7, gate: 0.4, seq: '0 2 1 3 0 2 1 3 0 2 1 3 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.18, det: 14, lp: 3200, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 0 . 2 . 4 . ? . 4 . 2 . 0 .',
        '0 . 0 . 2 . 4 . ? . 5 . 4 . 2 .',
        '2 . 2 . 4 . 6 . ? . 7 . 6 . 4 .',
        '6 . 6 . 8 . 9 . ? ? ? ? 8 . 6 .'] } }),
    // Mundo 4, EpicChampion corrupto: épica de guerra en menor, tambores y metales
    boss3: mk({
      bpm: 112, tonic: 50, scale: 'min', prog: [0, 5, 6, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.22, lp: 1200, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.75, seq: 'r . . r . . r . r . . r . . r .' },
      drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 8, lp: 2600, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - - . 0 . 2 - 4 - - - 2 - 0 -',
        '5 - - . 5 . 4 - 2 - - - 4 - 5 -',
        '6 - - . 6 . 8 - 9 - - - 8 - 6 -',
        '7 - - - 4 - 7 - 9 - 7 - 4 - - -'] } }),
    // Mundo 5, CyberMarine corrupto: darksynth industrial
    boss4: mk({
      bpm: 118, tonic: 45, scale: 'phr', prog: [0, 0, 1, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 900, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 600, oct: 0, seq: 'r r r r r r r r r r r r o o r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.08, lp: 2400, oct: 7, gate: 0.35, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 12, lp: 2000, gate: 0.95, oct: 14, up: 0, seq: [
        '0 - - - . . 1 - 0 - - - . . . .',
        '0 - - - . . 3 - 1 - - - . . . .',
        '1 - - - . . 3 - 4 - - - 3 - 1 -',
        '6 - - - 5 - 4 - 3 - 1 - 0 - - -'] } }),
    // Mundo 6, MemeLord corrupto: caos en escala de tonos enteros, con notas al azar
    boss5: mk({
      bpm: 156, tonic: 52, scale: 'wt', prog: [0, 1, 0, 2], swing: 0.12, dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 1400, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . o . r . o . r o . r . o r .' },
      drums: { k: 'x..x..x.x..x.x..', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, lp: 3600, gate: 0.6, oct: 6, up: 6, seq: [
        '0 . 2 . 4 . ? . 6 . ? . 4 . 2 .',
        '1 . 3 . 5 . ? . 7 . ? . 5 . 3 .',
        '0 . 2 . 4 . ? ? ? ? 8 . 6 . 4 .',
        '2 . 4 . 6 . 8 - - . ? . ? . ? .'] } }),
    // Mundo 7 y Modo Jefe, el CEO: la música de espera del menú… en versión malvada
    boss6: mk({
      bpm: 138, tonic: 53, scale: 'hmin', prog: [0, 5, 1, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, seq: 'r . r r . r r . r . r r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 10, lp: 2600, gate: 0.9, oct: 7, up: 7, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // ---- v0.9.13: facciones nuevas
    // Comunidad Gamer: chiptune con ritmo de torneo
    gamer: mk({
      bpm: 136, tonic: 50, scale: 'min', prog: [0, 5, 2, 6], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 1600, att: 0.03 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . r r . r . r r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3400, oct: 7, gate: 0.4, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 2' },
      lead: { wave: 'square', vol: 0.17, lp: 3600, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 - . .',
        '5 . 4 . 2 . 0 . 2 . 4 . 5 - . .',
        '2 . 4 . 5 . 4 . 2 . 5 . 9 - . .',
        '6 . 5 . 4 . 2 . 1 . 2 . 4 - 6 .'] } }),
    // Olvidados: 8 bits nostálgicos, como un juego que nunca salió
    olvidados: mk({
      bpm: 112, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.08, dv: 0.9,
      pad: { wave: 'triangle', vol: 0.16, lp: 1200, att: 0.08 },
      bass: { wave: 'triangle', vol: 0.5, seq: 'r . . r . . r . r . . r . . o .' },
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2400, oct: 7, gate: 0.5, seq: '0 1 2 1 0 1 2 3 0 1 2 1 0 1 2 3' },
      lead: { wave: 'square', vol: 0.15, lp: 2600, gate: 0.85, oct: 7, up: 7, seq: [
        '4 - - . 2 . 4 . 7 - - . 6 - 4 .',
        '4 - - . 1 . 4 . 6 - - . 4 - 1 .',
        '5 - - . 4 . 2 . 4 - - . 2 - 0 .',
        '3 - - . 4 . 5 . 6 - - - 4 - - .'] } }),
    // Cultura Pop: fanfarria de película taquillera
    pop: mk({
      bpm: 120, tonic: 48, scale: 'maj', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 1400, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 700, seq: 'r . . r r . . . r . . r r . o .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x..x', t: '..............x.', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 8, lp: 3000, gate: 0.9, oct: 7, up: 0, seq: [
        '4 - - 4 7 - - - 9 - 7 - 4 - - -',
        '5 - - 5 7 - - - 9 - 11 - 12 - - -',
        '10 - - 9 7 - - - 5 - 7 - 9 - - -',
        '11 - - - 9 - 7 - 8 - - - 11 - - -'] } }),
    // Mundo 8, VikingoPerdido corrupto: marcha vikinga con tambores de guerra
    boss7: mk({
      bpm: 104, tonic: 45, scale: 'min', prog: [0, 6, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 900, att: 0.1 },
      bass: { wave: 'square', vol: 0.45, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . r r r .' },
      drums: { k: 'x...x...x...x.x.', t: '..x...x...x.xx..', s: '....x.......x...' },
      lead: { wave: 'square', vol: 0.18, det: 6, lp: 2400, gate: 0.85, oct: 7, up: 0, seq: [
        '0 - - 2 3 - 2 - 0 - - - 4 - 3 -',
        '6 - - 5 4 - 3 - 4 - - - 2 - - -',
        '5 - - 4 3 - 2 - 3 - - - 5 - 7 -',
        '6 - - - 4 - - - 6 - 5 - 4 - - -'] } }),
    // Mundo 9, PayStation sin lector: música de tienda de consolas, pero fría y amenazante
    boss8: mk({
      bpm: 132, tonic: 47, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 650, oct: 0, seq: 'r . r . . r . r r . r . . r o .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
      arp: { wave: 'triangle', vol: 0.09, lp: 3200, oct: 7, gate: 0.5, seq: '0 2 1 3 0 2 1 3 0 2 1 3 3 2 1 0' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 12, lp: 2800, gate: 0.8, oct: 14, up: 0, seq: [
        '0 . . 0 . . 2 . 4 . . 4 . . 2 .',
        '5 . . 5 . . 4 . 2 . . 2 . . 4 .',
        '3 . . 3 . . 2 . 0 . . 0 . . 2 .',
        '4 . . 6 . . 7 - - . 6 . 4 . 2 .'] } }),
    // Mundo 10, ProGamer corrupto: electrónica de final de torneo
    boss9: mk({
      bpm: 150, tonic: 49, scale: 'min', prog: [0, 0, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 750, oct: 0, seq: '. r . r . r . r . r . r . r r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '.x.x.x.x.x.x.x.x', o: '..............x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3600, oct: 14, gate: 0.35, seq: '0 1 2 3 0 1 2 3 0 1 2 3 3 2 1 0' },
      lead: { wave: 'square', vol: 0.17, det: 8, lp: 3400, gate: 0.6, oct: 14, up: 0, seq: [
        '0 . 0 . 3 . 0 . 4 . 3 . 2 . 0 .',
        '0 . 0 . 3 . 0 . 6 . 5 . 4 . 2 .',
        '5 . 5 . 7 . 5 . 9 . 7 . 5 . 4 .',
        '6 . 6 . 8 . 6 . 10 - - . 9 . 8 .'] } }),
    // Mundo 11, LaDirectora corrupta: tráiler dramático en menor armónica
    boss10: mk({
      bpm: 92, tonic: 41, scale: 'hmin', prog: [0, 5, 3, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1000, att: 0.15 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 520, seq: 'r - - - . . r . r - - - . . o .' },
      drums: { k: 'x.......x.x.....', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 10, lp: 2400, gate: 0.95, oct: 7, up: 7, seq: [
        '4 - - - 3 - 4 - 6 - - - 4 - - -',
        '5 - - - 4 - 2 - 4 - - - 2 - - -',
        '3 - - - 2 - 3 - 5 - - - 3 - - -',
        '4 - - - 6 - 7 - 6 - - - 4 - - -'] } }),
    // Mundo 12, el Presidente de Phony: el sonido de arranque de una consola… en versión malvada
    boss11: mk({
      bpm: 144, tonic: 46, scale: 'phr', prog: [0, 1, 0, 5], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 900, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r r . r r . r . r r . r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2700, gate: 0.85, oct: 7, up: 7, seq: [
        '0 . 1 . 0 . 4 - - . 3 . 1 . 0 .',
        '1 . 2 . 1 . 5 - - . 4 . 2 . 1 .',
        '0 . 1 . 3 . 4 - - . 6 . 7 - - .',
        '5 . 4 . 3 . 1 - - . 0 . 1 . 0 .'] } }),
    // jingles de final de partida (suenan una vez y vuelve el menú)
    win: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.22, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    lose: mk({
      bpm: 76, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.2, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  };
  return T;
})();

;
// Fans of Toys · adaptador · DOM: las ayudas de página que usan todas las pantallas. TY.crea monta un elemento, TY.capa() es donde se
// monta la interfaz (#ty-capa) y TY.cuenta hace subir un número poco a poco (o lo pone de golpe si las animaciones están apagadas).
'use strict';
TY.crea = (etiqueta, props = {}, ...hijos) => {
  const e = Object.assign(document.createElement(etiqueta), props);
  e.append(...hijos.filter(h => h !== null && h !== undefined && h !== false));
  return e;
};
TY.capa = () => document.getElementById('ty-capa');
TY.animado = true;   // las pruebas lo apagan para no esperar
TY.espera = ms => new Promise(listo => setTimeout(listo, TY.animado ? ms : 0));
// escribe en `elemento` un número que sube de 0 a `hasta` en `ms`
TY.cuenta = (elemento, hasta, ms = 500) => new Promise(listo => {
  if (!TY.animado) { elemento.textContent = hasta; return listo(); }
  const inicio = performance.now();
  const paso = ahora => {
    const t = Math.min(1, (ahora - inicio) / ms);
    elemento.textContent = Math.round(hasta * t);
    if (t < 1) requestAnimationFrame(paso); else listo();
  };
  requestAnimationFrame(paso);
});

;
// Fans of Toys · adaptador · ALMACÉN LOCAL: los récords y la partida en curso en el localStorage de este móvil, con la clave de
// AJUSTES.guardado (`for-toys-v1`). Un solo JSON. Sin almacenamiento (modo privado) o con el JSON roto se juega igual, sin guardar.
'use strict';
TY.creaAlmacenLocal = (clave, almacenamiento) => ({
  carga() {
    try { return JSON.parse(almacenamiento.getItem(clave)) || null; } catch (e) { return null; }   // sin almacenamiento o JSON roto: se empieza de cero
  },
  guarda(json) {
    try { almacenamiento.setItem(clave, JSON.stringify(json)); return true; } catch (e) { return false; }   // sin almacenamiento: se juega igual, sin guardar
  },
});

;
// Fans of Toys · adaptador · SONIDO Y MÚSICA: los efectos del prototipo, hechos por código con el motor de core (tone: sin archivos), y la
// música, que son las canciones de la serie (core/js/serie/canciones.js, como en los demás prototipos). Suena «menu» (la de espera de
// Microblizz) en el inicio y el final; en la partida, la de la franquicia de moda del trimestre, algo más deprisa en Navidad.
// Todo es provisional: lo definitivo lo hará Yoshi cuando el prototipo se dé por bueno. Las cuatro funciones sueltas del final son las
// que pide por su nombre el motor de sonido de core.
'use strict';
TY.sonido = (() => {
  const puede = () => typeof tone === 'function';
  const SONIDOS = {
    boton: () => tone(520, 620, .05, 'square', .1),
    carta: () => tone(300, 420, .06, 'triangle', .14),
    produce: () => { tone(180, 120, .12, 'sawtooth', .14); tone(240, 480, .1, 'square', .1, .1); },
    moneda: () => tone(1100, 1500, .05, 'square', .08),
    suma: () => { [523, 659, 784].forEach((f, i) => tone(f, f, .09, 'triangle', .16, i * .07)); },
    pierde: () => { tone(260, 180, .16, 'sawtooth', .14); },
    meta: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .13, 'triangle', .18, i * .09)); },
    despido: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, f * .9, .22, 'sawtooth', .16, i * .17)); },
    noticia: () => { tone(700, 700, .07, 'square', .12); tone(700, 700, .07, 'square', .12, .12); },
    pop: () => tone(900, 1400, .05, 'square', .1),                                  // un acierto en un minijuego
    golpe: () => { tone(160, 80, .12, 'sawtooth', .16); },                          // un fallo, o el golpe de la prensa
    hallazgo: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, .1, 'triangle', .17, i * .08)); },   // algo nuevo en la vitrina
  };
  return {
    nombres: () => Object.keys(SONIDOS),
    suena(nombre) { if (puede() && SONIDOS[nombre]) SONIDOS[nombre](); },
  };
})();

// la canción de cada franquicia: las de facción de la serie; la de la Torre (oficina), la de la comunidad gamer
TY.MUSICA = TY.congela({ animales: 'animales', nomuertos: 'nomuertos', pop: 'pop', streamers: 'streamers', ciber: 'ciber', oficina: 'gamer' });
function sonidoApagado() { return false; }
function volGeneral() { return 1; }
function volMusica() { return 0.35; }
// qué canción toca: la llama principal.js cada poco
function musicUpdate() {
  if (typeof AC === 'undefined' || !AC || !M.bus || typeof TRACKS === 'undefined' || !TY.sesion) return;
  const p = TY.sesion.partida, enPartida = TY.pantallas.enPartida() && p;
  const quiere = enPartida && TRACKS[TY.MUSICA[p.moda]] ? TY.MUSICA[p.moda] : 'menu';
  if (M.name !== quiere) musicSet(quiere);
  M.tmT = enPartida && p.mes === 11 ? 1.15 : 1;
}

;
// Fans of Toys · adaptador · DIBUJOS (datos): el pixel art provisional del prototipo, escrito a mano como rejillas de 12 x 12 letras.
// Cada letra es un color de PALETA y el punto es transparente. Los pinta adaptadores/iconos.js. El arte definitivo lo hará Yoshi.
'use strict';
TY.DIBUJOS = TY.congela({
  PALETA: { o: '#1b1320', w: '#fff7e8', p: '#ff8fb0', r: '#e2452f', g: '#5fc04a', G: '#2f7d32', b: '#3aa0e8', B: '#1c5fa8', y: '#ffd23f', n: '#ff8a1f',
    c: '#f2c79a', m: '#8a5a34', t: '#35c7b0', k: '#2a2a3a', s: '#cfe8f5', d: '#c9560a' },
  bunny: ['..oo....oo..', '.owpo..opwo.', '.owpo..opwo.', '.owpo..opwo.', '.owwoooowwo.', 'owwwwwwwwwwo', 'owwowwwwowwo', 'owwwwppwwwwo', 'owwwwrrwwwwo', '.owwwwwwwwo.', '..oowwwwoo..', '....oooo....'],
  becario: ['....oooo....', '...ommmmo...', '...occcco...', '...ocococ...', '...occcco...', '..oowwwwoo..', '.owwwrrwwwo.', '.owowrrwowo.', '.ocowwwwoco.', '...obbbbo...', '...obooBo...', '...oo..oo...'],
  zombi: ['...oooooo...', '..oggggggo..', '.oggggggggo.', '.ogwoggwogo.', '.ogwwggoogo.', '.oggggggggo.', '.ogGoGoGogo.', '..ogggggGo..', '...oGGGGo...', '..oGmmmmGo..', '..oGmoomGo..', '...oo..oo...'],
  slime: ['...oooooo...', '..onnnnnno..', '...oooooo...', '..osssssso..', '.ossttttsso.', '.osttttttso.', '.ostotttoto.', '.osttttttso.', '.osttooottso', '.osttttttso.', '..osssssso..', '...oooooo...'],
  lola: ['...oooooo...', '..orrrrrro..', '.orrccccrro.', '.orcococro..', '.orccccccro.', '.orccrrccro.', '..oobbbboo..', '.obbbwwbbbo.', '.ocobbbboco.', '...obbbbo...', '...oboobo...', '...oo..oo...'],
  streamer: ['..oyyyyyyo..', '.oy......yo.', '.oy.oooo.yo.', '.oy.occo.yo.', '.oy.ocoo.yo.', '..oyoccoyo..', '...oyyyyo...', '..oottttoo..', '.otttwwttto.', '.ocottttoco.', '...okkkko...', '...oo..oo...'],
  caja: ['............', '..oooooooo..', '.onnnnnnnno.', '.onyynnyyno.', 'oooooooooooo', 'onnnnyynnnno', 'onnnynnynnno', 'onnnnnyynnno', 'onnnnnynnnno', 'onnnnnnnnnno', 'onnnnnynnnno', 'oooooooooooo'],
  survivalbot: ['.....oo.....', '.....or.....', '..oooooooo..', '.osssssssso.', '.osroossroo.', '.osssssssso.', '.osokokokso.', '..oooooooo..', '.osbbbbbbso.', '.osbyybbbso.', '..oobbbboo..', '..oko..oko..'],
  trituradora: ['.oooooooooo.', 'okkkkkkkkkko', 'okwwwwwwwwko', 'okwwwwwwwwko', 'oooooooooooo', 'okskskskskso', 'osksksksksko', 'oooooooooooo', 'okkkkkkkkrko', 'okwkwkwkkkko', 'okkkkkkkkkko', '.oooooooooo.'],
  ceo: ['...oooooo...', '..okkkkkko..', '..occcccco..', '..ocococo...', '..occcccco..', '.ookkrrkkoo.', 'okkkwrrwkkko', 'okokkrrkkoko', 'ocokkkkkkoco', '..okkkkkoyyo', '..okookkoyyo', '..oo..oo.oo.'],
  moneda: ['............', '...oooooo...', '..oyyyyyyo..', '.oyyyyyyyyo.', '.oyyynnyyyo.', '.oyynyyyyyo.', '.oyynyyyyyo.', '.oyyynnyyyo.', '.oyyyyyyyyo.', '..oyyyyyyo..', '...oooooo...', '............'],
});

;
// Fans of Toys · adaptador · ICONOS: pinta el pixel art de TY.DIBUJOS en un lienzo pequeño (TY.icono) y dibuja el retrato de cada
// ejecutivo (TY.retrato): una cara de 12 x 12 que sale del nombre de la mejora, siempre la misma para la misma mejora y siempre de frente.
'use strict';
(() => {
  const LADO = 12;
  const lienzo = px => Object.assign(document.createElement('canvas'), { width: LADO, height: LADO, className: 'ty-icono', style: `width:${px}px;height:${px}px` });
  const pinta = (ctx, filas, paleta) => filas.forEach((fila, y) => [...fila].forEach((letra, x) => {
    if (paleta[letra]) { ctx.fillStyle = paleta[letra]; ctx.fillRect(x, y, 1, 1); }
  }));
  TY.icono = (id, px = 48) => {
    const c = lienzo(px);
    const raro = TY.RAROS.find(r => r.id === id);   // un raro se dibuja como su juguete normal
    pinta(c.getContext('2d'), TY.DIBUJOS[raro ? raro.base : id] || TY.DIBUJOS.caja, TY.DIBUJOS.PALETA);
    return c;
  };

  const PIEL = ['#f2c79a', '#d9a066', '#a8683c', '#ffe0bd'], PELO = ['#1b1320', '#8a5a34', '#e2452f', '#ffd23f', '#fff7e8', '#ff8a1f'], ROPA = ['#3aa0e8', '#e2452f', '#5fc04a', '#ff8a1f', '#35c7b0', '#1c5fa8'];
  const CARA = ['....hhhh....', '..hhhhhhhh..', '.hhhhhhhhhh.', '.hhsssssshh.', '.hssssssssh.', '.hsosssosss.', '.hssssssssh.', '..sssmmsss..', '...ssssss...', '..rrrssrrr..', '.rrrrccrrrr.', '.rrrrccrrrr.'];
  const numero = texto => [...texto].reduce((n, letra) => (n * 31 + letra.charCodeAt(0)) >>> 0, 7);
  TY.retrato = (id, px = 48) => {
    const n = numero(id), c = lienzo(px);
    pinta(c.getContext('2d'), CARA, { h: PELO[n % PELO.length], s: PIEL[(n >> 3) % PIEL.length], r: ROPA[(n >> 5) % ROPA.length], o: '#1b1320', m: '#c0392b', c: '#fff7e8' });
    return c;
  };
})();

;
// Fans of Toys · adaptador · FONDO: el tapete que se mueve detrás de las pantallas. Una pintura que gira despacio, calculada en un
// lienzo muy pequeño (se estira con los píxeles gordos) para que no gaste batería en el móvil. Colores propios: verde tapete y naranja.
'use strict';
TY.creaFondo = lienzo => {
  const ANCHO = 54, ALTO = 96, ctx = lienzo.getContext('2d');
  lienzo.width = ANCHO; lienzo.height = ALTO;
  const imagen = ctx.createImageData(ANCHO, ALTO);
  const TONOS = [[18, 74, 68], [24, 104, 88], [38, 138, 104], [226, 122, 40], [246, 178, 62]];
  let tono = 0;   // 0 normal; sube al cerrar un trimestre y vuelve solo
  const color = v => {
    const t = Math.max(0, Math.min(.999, v)) * (TONOS.length - 1), i = Math.floor(t), f = t - i, a = TONOS[i], b = TONOS[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  };
  const pinta = segundos => {
    const d = imagen.data, t = segundos * .25;
    for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
      const u = (x / ANCHO - .5) * 2, v = (y / ALTO - .5) * 3.4, r = Math.hypot(u, v), giro = Math.atan2(v, u) + r * 1.6 - t;
      const onda = Math.sin(giro * 3 + Math.sin(r * 4 - t * 1.3) * 1.5) * .5 + .5;
      const c = color(onda * .62 + Math.sin(r * 5 + t) * .08 + tono * .3), i = (y * ANCHO + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    ctx.putImageData(imagen, 0, 0);
    tono *= .97;
  };
  return { pinta, celebra() { tono = 1; } };
};

;
// Fans of Toys · adaptador · PANTALLAS: el gestor. Cada pantalla se apunta sola con TY.pantallas.registra(nombre, monta) y `monta()`
// devuelve su elemento ya construido. `sigue()` enseña la pantalla que toca según la fase de la partida. TY.aviso enseña una frase
// corta abajo durante un momento (lo que hace una mejora, el caso real de una noticia).
'use strict';
TY.pantallas = (() => {
  const registro = {}, DE_FASE = { director: 'mejora', mejora: 'mejora', noticia: 'noticia', fabrica: 'fabrica', resultado: 'resultado', fin: 'fin' };
  let actual = null;
  return {
    registra(nombre, monta) { registro[nombre] = monta; },
    ve(nombre) {
      if (TY.minijuegoPara) TY.minijuegoPara();   // un minijuego a medias se para al cambiar de pantalla
      actual = nombre;
      const capa = TY.capa();
      capa.dataset.pantalla = nombre;
      capa.replaceChildren(registro[nombre]());
      if (TY.tutorial) TY.tutorial.alMostrar(nombre);
    },
    sigue() { const p = TY.sesion.partida; this.ve(p ? DE_FASE[p.fase] : 'inicio'); },
    get actual() { return actual; },
    enPartida: () => !!actual && actual !== 'inicio' && actual !== 'fin',
  };
})();
TY.aviso = (titulo, texto) => {
  document.querySelectorAll('.ty-aviso').forEach(a => a.remove());
  const aviso = TY.crea('div', { className: 'ty-aviso' }, TY.crea('b', { textContent: titulo }), TY.crea('span', { textContent: texto }));
  aviso.onclick = () => aviso.remove();
  document.getElementById('ty-escenario').append(aviso);
  setTimeout(() => aviso.remove(), 4500);
};

;
// Fans of Toys · adaptador · MARCADORES: la franja de arriba de las pantallas de partida. Mes, dinero, la meta del trimestre con su
// barra, la franquicia de moda y los fichajes (al tocar uno, dice lo que hace). TY.hud(partida) devuelve el elemento.
'use strict';
TY.hud = partida => {
  const C = TY.crea, mes = Math.max(0, partida.mes), trimestre = TY.juego.trimestre({ ...partida, mes }), meta = TY.juego.meta({ ...partida, mes });
  const logrado = partida.beneficioTrimestre, lleno = Math.max(0, Math.min(100, logrado / meta * 100));
  const fichajes = partida.mejoras.map(id => {
    const m = TY.MEJORAS.find(x => x.id === id);
    return C('button', { className: 'ty-fichaje', title: tr(m.nombre), onclick: () => { TY.sonido.suena('boton'); TY.aviso(tr(m.nombre), tr(m.texto)); } }, TY.retrato(id, 30));
  });
  const salir = C('button', { className: 'ty-salir', textContent: tr('Salir'), onclick: () => { TY.sonido.suena('boton'); TY.pantallas.ve('inicio'); } });
  return C('header', { className: 'ty-hud' },
    C('div', { className: 'ty-hud-fila' },
      C('span', { className: 'ty-chip ty-mes' }, tr(TY.TEXTOS.meses[mes]), C('small', { textContent: ` ${mes + 1}/12` })),
      C('span', { className: 'ty-chip ty-dinero' }, TY.icono('moneda', 22), C('b', { textContent: partida.dinero })),
      salir),
    C('div', { className: 'ty-meta' },
      C('span', { textContent: tr('Meta del trimestre {n}', { n: trimestre + 1 }) }),
      C('b', { textContent: `${logrado} / ${meta}` }),
      C('i', { className: 'ty-barra' }, C('i', { className: logrado >= meta ? 'ty-llena' : '', style: `width:${lleno}%` }))),
    C('div', { className: 'ty-hud-fila ty-equipo' }, ...fichajes,
      partida.moda ? C('span', { className: 'ty-chip ty-moda', textContent: tr('De moda: {f}', { f: tr(TY.FRANQUICIAS[partida.moda]) }) }) : null));
};

;
// Fans of Toys · pantalla · INICIO: el título, el récord y los botones para empezar un año o seguir el que estaba a medias.
'use strict';
TY.pantallas.registra('inicio', () => {
  const C = TY.crea, d = TY.sesion.datos;
  const empieza = () => { TY.sonido.suena('produce'); TY.sesion.empieza(); TY.pantallas.sigue(); };
  const tutorial = () => { TY.sonido.suena('produce'); TY.tutorial.repite(); TY.sesion.empieza(); TY.pantallas.sigue(); };
  const pasos = ['Cada mes eliges qué fabricar, a qué precio y cuánto lo anuncias.', 'Cada tres meses hay una meta de beneficio. Si no llegas, te despiden.'];
  return C('section', { className: 'ty-pantalla ty-inicio' },
    C('div', { className: 'ty-escaparate' }, ...['bunny', 'survivalbot', 'caja', 'ceo', 'slime'].map((id, i) => Object.assign(TY.icono(id, 52), { style: `width:52px;height:52px;animation-delay:${i * -.4}s` }))),
    C('h1', { className: 'ty-logo' }, C('span', { textContent: 'FANS OF' }), C('b', { textContent: 'TOYS' })),
    C('p', { className: 'ty-lema', textContent: tr('La fábrica de juguetes de Microblizz. Año fiscal nuevo, meta nueva.') }),
    d.record !== null ? C('p', { className: 'ty-record', textContent: tr('Récord: {r} · Años jugados: {p} · Ascensos: {v}', { r: d.record, p: d.partidas, v: d.victorias }) }) : null,
    C('div', { className: 'ty-botones' },
      TY.sesion.enCurso() ? C('button', { className: 'ty-boton ty-azul', id: 'ty-continuar', textContent: tr('Seguir el año'), onclick: () => { TY.sonido.suena('boton'); TY.pantallas.sigue(); } }) : null,
      C('button', { className: 'ty-boton ty-principal', id: 'ty-empezar', textContent: tr('Empezar el año'), onclick: empieza }),
      C('div', { className: 'ty-botones-fila' },
        C('button', { className: 'ty-boton ty-dorado', id: 'ty-vitrina', textContent: tr('Vitrina {n}/{t}', { n: TY.Coleccion.cuantos(d.coleccion), t: TY.TODOS.length }),
          onclick: () => { TY.sonido.suena('boton'); TY.pantallas.ve('vitrina'); } }),
        C('button', { className: 'ty-boton ty-azul', id: 'ty-tutorial', textContent: tr('Cómo se juega'), onclick: tutorial }))),
    C('ol', { className: 'ty-ayuda' }, ...pasos.map(t => C('li', { textContent: tr(t) }))),
    C('p', { className: 'ty-nota', textContent: tr('Prototipo: los dibujos y los sonidos son provisionales.') }));
});

;
// Fans of Toys · pantalla · MEJORA: elegir 1 de 3 ejecutivos o políticas de empresa. Sale al empezar el año (el primer fichaje) y al
// pasar la meta de cada trimestre.
'use strict';
TY.pantallas.registra('mejora', () => {
  const C = TY.crea, p = TY.sesion.partida, primera = p.fase === 'director';
  const elige = id => { TY.sonido.suena('suma'); TY.sesion.eligeMejora(id); TY.pantallas.sigue(); };
  const carta = id => {
    const m = TY.MEJORAS.find(x => x.id === id);
    return C('article', { className: 'ty-carta ty-carta-mejora' }, TY.retrato(id, 60),
      C('div', {}, C('h3', { textContent: tr(m.nombre) }), C('p', { textContent: tr(m.texto) })),
      C('button', { className: 'ty-boton ty-principal ty-fichar', textContent: tr('Fichar'), onclick: () => elige(id) }));
  };
  return C('section', { className: 'ty-pantalla ty-mejora' },
    C('h2', { className: 'ty-titulo', textContent: tr(primera ? 'Tu primer fichaje' : 'Meta conseguida') }),
    C('p', { className: 'ty-sub', textContent: tr(primera ? 'Elige con quién empiezas el año. Cada uno cambia una regla.' : 'El consejo está contento. Elige una mejora para lo que queda de año.') }),
    ...p.ofertaMejoras.map(carta));
});

;
// Fans of Toys · pantalla · NOTICIA: una noticia que pide decidir entre dos opciones antes de fabricar. Enseña también el caso real
// en que se inspira.
'use strict';
TY.pantallas.registra('noticia', () => {
  const C = TY.crea, p = TY.sesion.partida, n = TY.NOTICIAS.find(x => x.id === p.noticia.id);
  const decide = i => { TY.sonido.suena('boton'); TY.sesion.decideNoticia(i); TY.pantallas.sigue(); };
  TY.sonido.suena('noticia');
  return C('section', { className: 'ty-pantalla ty-noticia' }, TY.hud(p),
    C('article', { className: 'ty-carta ty-periodico' },
      C('span', { className: 'ty-cabecera', textContent: tr('Noticia del mes') }),
      C('h2', { textContent: tr(n.titulo) }),
      C('p', { textContent: tr(n.texto) }),
      C('p', { className: 'ty-real' }, C('b', { textContent: tr('Pasó de verdad:') }), ' ' + tr(n.real))),
    C('div', { className: 'ty-botones' }, ...n.opciones.map((o, i) => C('button', { className: `ty-boton ${i ? 'ty-azul' : 'ty-principal'}`, textContent: tr(o.texto), onclick: () => decide(i) }))));
});

;
// Fans of Toys · pantalla · FÁBRICA: la decisión del mes. Tres cartas de juguete y tres filas de botones (cantidad, precio y
// publicidad). Debajo, lo que vas a gastar y la previsión de ventas, que cambian con cada toque, y el botón de producir.
'use strict';
(() => {
  const C = TY.crea;
  const ctx = () => ({ reglas: AJUSTES, juguetes: TY.JUGUETES });
  const juguete = id => TY.TODOS.find(j => j.id === id);
  // lo que se suele vender con esa jugada, sin contar la suerte
  const prevision = (p, e) => Math.round(TY.Mercado.factores(p, juguete(e.juguete), e, TY.juego.ficha(p), ctx()).reduce((n, f) => n * f.x, juguete(e.juguete).demanda));
  // el primer juguete que se puede fabricar con lo que hay
  const preferido = p => p.oferta.find(id => TY.juego.plan(p, { juguete: id, cantidad: 'media', precio: 'normal', publicidad: 'nada' }).puede) || p.oferta[0];

  const cartaJuguete = (p, e, id, elige) => {
    const j = juguete(id), stock = p.stock[id] || 0, pagado = p.moldes.includes(id);
    const dorado = TY.sesion.datos.coleccion.oro.includes(id);
    const sellos = [
      j.raro ? C('span', { className: 'ty-sello ty-s-raro', textContent: tr('Edición limitada') }) : null,
      dorado ? C('span', { className: 'ty-sello ty-s-oro', textContent: tr('Dorada') }) : null,
      j.franquicia === p.moda ? C('span', { className: 'ty-sello ty-s-moda', textContent: tr('De moda') }) : null,
      p.juguetePremiado && p.juguetePremiado.id === id ? C('span', { className: 'ty-sello ty-s-fiebre', textContent: tr('Fiebre') }) : null,
      stock ? C('span', { className: 'ty-sello ty-s-stock', textContent: tr('Almacén: {n}', { n: stock }) }) : null];
    return C('button', { className: `ty-carta ty-juguete${e.juguete === id ? ' ty-elegida' : ''}${j.raro ? ' ty-raro' : ''}${dorado ? ' ty-es-oro' : ''}`, onclick: () => elige(id) },
      TY.icono(id, 56), C('h3', { textContent: tr(j.nombre) }),
      C('p', { className: 'ty-dato', textContent: tr('Hacerlo: {n}', { n: j.coste }) }),
      C('p', { className: 'ty-dato', textContent: tr('Se vende a: {n}', { n: j.precio }) }),
      C('p', { className: `ty-dato ${pagado || j.raro ? 'ty-pagado' : 'ty-molde'}`, textContent: j.raro ? tr('Sin molde') : pagado ? tr('Molde pagado') : tr('Molde: {n}', { n: j.molde }) }),
      C('div', { className: 'ty-sellos' }, ...sellos));
  };

  // una fila de botones para una de las tres decisiones; `pie(nivel)` es el número pequeño de cada botón
  const fila = (p, e, clave, titulo, textos, pie, cambia) => C('div', { className: `ty-fila ty-f-${clave}` },
    C('span', { className: 'ty-rotulo', textContent: tr(titulo) }),
    ...Object.keys(textos).map(nivel => {
      const cara = !TY.juego.plan(p, { ...e, [clave]: nivel }).puede;
      return C('button', { className: `ty-opcion${e[clave] === nivel ? ' ty-elegida' : ''}${cara ? ' ty-no-llega' : ''}`, onclick: () => cambia(clave, nivel) },
        C('b', { textContent: tr(textos[nivel]) }), C('small', { textContent: pie(nivel) }));
    }));

  const resumen = (p, e, plan) => {
    const ventas = prevision(p, e), partes = [[plan.produccion, 'fabricar {n}'], [plan.molde, 'molde {n}'], [plan.publicidad, 'anuncio {n}']]
      .filter(x => x[0]).map(x => tr(x[1], { n: x[0] })).join(' + ');
    const pista = !plan.disponibles ? '' : ventas > plan.disponibles * 1.15 ? tr('Te vas a quedar corto.') : plan.disponibles > ventas * 1.3 ? tr('Te va a sobrar.') : tr('Vas bien de cantidad.');
    return C('div', { className: 'ty-resumen' },
      C('p', {}, C('b', { className: 'ty-gasto', textContent: tr('Gastas {n}', { n: plan.total }) }), partes ? C('small', { textContent: ` (${partes})` }) : null),
      C('p', { textContent: tr('Tendrás {u} para vender a {p} cada uno.', { u: plan.disponibles, p: plan.precio }) }),
      C('p', {}, C('b', { className: 'ty-prevision', textContent: tr('Previsión: unas {n} ventas.', { n: ventas }) }), ' ', C('span', { className: 'ty-pista', textContent: pista })));
  };

  const noticia = p => {
    if (!p.noticia) return null;
    const n = TY.NOTICIAS.find(x => x.id === p.noticia.id);
    const nota = p.noticia.opcion === undefined ? n.texto : n.opciones[p.noticia.opcion].resultados[p.noticia.resultado].nota;
    return C('button', { className: 'ty-banda', onclick: () => TY.aviso(tr('Pasó de verdad:'), tr(n.real)) }, C('b', { textContent: tr(n.titulo) }),
      C('span', { textContent: tr(nota) + (p.multaMes ? ' ' + tr('Te cuesta {n}.', { n: p.multaMes }) : '') }));
  };

  const textoBoton = (plan, e, p) => {
    if (!plan.puede) return tr('No te llega el dinero');
    if (e.cantidad !== 'nada') return tr('Producir');
    return (p.stock[e.juguete] || 0) ? tr('Vender lo del almacén') : tr('Pasar el mes');
  };

  TY.pantallas.registra('fabrica', () => {
    const p = TY.sesion.partida, e = { juguete: preferido(p), cantidad: 'media', precio: 'normal', publicidad: 'nada' };
    const raiz = C('section', { className: 'ty-pantalla ty-fabrica' });
    // con algo que fabricar, antes sale el minijuego del mes (que se puede saltar); sin nada, el mes pasa directo
    const produce = () => {
      if (e.cantidad !== 'nada' && TY.juego.plan(p, e).puede) { TY.jugada = { ...e }; TY.sonido.suena('boton'); return TY.pantallas.ve('minijuego'); }
      const r = TY.sesion.produce(e);
      if (!r.ok) return TY.sonido.suena('pierde');
      TY.sonido.suena('produce'); TY.pantallas.sigue();
    };
    const pinta = () => {
      const plan = TY.juego.plan(p, e), j = plan.juguete, t = TY.juego.trimestre(p) + 1;
      const cambia = (clave, nivel) => { e[clave] = nivel; TY.sonido.suena('boton'); pinta(); };
      const elige = id => { e.juguete = id; TY.sonido.suena('carta'); pinta(); };
      raiz.replaceChildren(...[TY.hud(p), noticia(p),
        C('div', { className: 'ty-mano' }, ...p.oferta.map(id => cartaJuguete(p, e, id, elige))),
        fila(p, e, 'cantidad', 'Cantidad', TY.TEXTOS.cantidades, n => (n === 'nada' ? '0' : String(TY.Mercado.lote(j, n, AJUSTES))), cambia),
        fila(p, e, 'precio', 'Precio', TY.TEXTOS.precios, n => String(TY.juego.plan(p, { ...e, precio: n }).precio), cambia),
        fila(p, e, 'publicidad', 'Publicidad', TY.TEXTOS.publicidad, n => String(Math.round(AJUSTES.publicidad[n].coste * t * TY.juego.ficha(p).publicidadCoste)), cambia),
        resumen(p, e, plan),
        C('button', { className: 'ty-boton ty-principal ty-producir', id: 'ty-producir', disabled: !plan.puede, textContent: textoBoton(plan, e, p), onclick: produce })].filter(Boolean));
    };
    pinta();
    return raiz;
  });
})();

;
// Fans of Toys · pantalla · MINIJUEGO: el marco de los tres minijuegos del mes (adaptadores/minijuego-*.js). Sale al pulsar «Producir»:
// primero se explica lo que hay que hacer (con un botón para saltarlo), luego se juega unos 10 segundos y al final se ve la nota y el
// bonus que da. «Producir» entonces pasa la jugada guardada en TY.jugada y la nota (TY.sesion.produce). Saltarlo produce sin bonus.
'use strict';
TY.minijuegos = {};   // cada minijuego se apunta aquí: monta(area, escenario, { juguete, marcador, termina }) y devuelve la función que lo para
TY.jugada = null;     // la jugada de la fábrica que espera al minijuego: { juguete, cantidad, precio, publicidad }
TY.minijuegoPara = null;

TY.pantallas.registra('minijuego', () => {
  const C = TY.crea, partida = TY.sesion.partida, jugada = TY.jugada, tipo = TY.juego.minijuego(partida), def = TY.MINIJUEGOS[tipo];
  const area = C('div', { className: 'ty-mj-area' }), marcador = C('b', { className: 'ty-mj-marcador' }), acciones = C('div', { className: 'ty-botones' });
  const boton = (texto, clase, id, alTocar) => C('button', { className: `ty-boton ${clase}`, id, textContent: tr(texto), onclick: () => { TY.sonido.suena('boton'); alTocar(); } });
  const sigue = bonus => {
    TY.minijuegoPara = null; TY.jugada = null;
    const r = TY.sesion.produce(jugada, bonus);
    if (r.ok) TY.sonido.suena('produce'); else TY.sonido.suena('pierde');
    TY.pantallas.sigue();
  };
  const premio = nota => {
    const e = TY.Minijuegos.efecto({ tipo, nota }, AJUSTES), n = Math.round((def.clave === 'unidades' ? e.unidades : e[def.clave] - 1) * 100);
    return tr(def.premio, { n });
  };
  const fin = nota => {
    TY.minijuegoPara = null; marcador.textContent = '';
    TY.sonido.suena(nota >= 0.8 ? 'meta' : 'suma');
    area.replaceChildren(C('div', { className: 'ty-mj-fin' }, C('b', { className: 'ty-mj-nota', textContent: `${Math.round(nota * 100)}%` }),
      C('p', { textContent: tr(nota >= 0.8 ? '¡Perfecto!' : nota >= 0.5 ? 'Bien hecho' : 'Se puede mejorar') }), C('p', { className: 'ty-mj-premio', textContent: premio(nota) })));
    acciones.replaceChildren(boton('Producir', 'ty-principal', 'ty-mj-producir', () => sigue({ tipo, nota })));
  };
  const juega = () => {
    acciones.replaceChildren(); area.replaceChildren();
    const semilla = (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
    const para = TY.minijuegos[tipo](area, TY.Minijuegos.escenario(tipo, semilla), { juguete: jugada.juguete, marcador,
      termina: datos => fin(TY.Minijuegos.nota(tipo, datos)) });
    TY.minijuegoPara = () => { para(); TY.minijuegoPara = null; };
  };
  area.append(C('div', { className: 'ty-mj-intro' }, TY.icono(jugada.juguete, 96), C('p', { textContent: tr(def.texto) }), C('p', { className: 'ty-mj-premio', textContent: premio(1) })));
  acciones.append(boton('Empezar', 'ty-principal', 'ty-mj-empezar', juega), boton('Saltar', 'ty-azul', 'ty-saltar', () => sigue(null)));
  return C('section', { className: 'ty-pantalla ty-minijuego' }, C('h2', { className: 'ty-titulo', textContent: tr(def.nombre) }),
    C('p', { className: 'ty-sub', textContent: tr('Minijuego del mes: si lo haces bien, ganas un bonus.') }), marcador, area, acciones);
});

;
// Fans of Toys · minijuego · CONTROL DE CALIDAD: doce juguetes pasan por la cinta y cinco están rotos (llevan una raya roja). Se tocan
// los rotos antes de que lleguen al final; tocar uno bueno resta. Pinta el escenario de TY.Minijuegos.escenario('calidad') y, al
// acabar, llama a termina({ aciertos, fallos, malos }). Devuelve la función que lo para.
'use strict';
TY.minijuegos.calidad = (area, esc, ctx) => {
  const C = TY.crea, cinta = C('div', { className: 'ty-cinta' }), LADO = 56;
  let aciertos = 0, fallos = 0, vivo = true, raf = 0;
  const inicio = performance.now();
  const muestra = () => { ctx.marcador.textContent = tr('Rotos cazados: {a} de {n}', { a: aciertos, n: esc.malos }); };
  const sale = (pieza, clase) => { pieza.estado = 'hecha'; pieza.boton.classList.add(clase); setTimeout(() => pieza.boton.remove(), 260); };
  const toca = pieza => {
    if (pieza.estado !== 'viaja') return;
    if (pieza.malo) { aciertos++; TY.sonido.suena('pop'); sale(pieza, 'ty-pop'); } else { fallos++; TY.sonido.suena('golpe'); sale(pieza, 'ty-mal'); }
    muestra();
  };
  const piezas = esc.piezas.map(d => {
    const pieza = { ...d, estado: 'espera', boton: C('button', { className: `ty-pieza${d.malo ? ' ty-rota' : ''}`, style: `width:${LADO}px;height:${LADO}px` }, TY.icono(ctx.juguete, LADO - 8)) };
    pieza.boton.onpointerdown = () => toca(pieza);
    return pieza;
  });
  // coloca una pieza según lo que lleva recorrido (0 a 1) y dice si sigue en la cinta
  const mueve = (pieza, t) => {
    if (pieza.estado === 'espera' && t >= pieza.t) { pieza.estado = 'viaja'; cinta.append(pieza.boton); }
    if (pieza.estado !== 'viaja') return pieza.estado === 'espera';
    const avance = (t - pieza.t) / esc.viaje;
    if (avance >= 1) { pieza.estado = 'fuera'; pieza.boton.remove(); return false; }
    pieza.boton.style.left = `calc(${avance * 100}% - ${avance * LADO}px)`;
    return true;
  };
  const paso = ahora => {
    if (!vivo) return;
    const quedan = piezas.filter(pieza => mueve(pieza, ahora - inicio)).length;
    if (quedan) raf = requestAnimationFrame(paso); else { vivo = false; ctx.termina({ aciertos, fallos, malos: esc.malos }); }
  };
  area.append(C('p', { className: 'ty-mj-leyenda', textContent: tr('Rotos: los de la raya roja') }), cinta);
  muestra();
  raf = requestAnimationFrame(paso);
  return () => { vivo = false; cancelAnimationFrame(raf); };
};

;
// Fans of Toys · minijuego · LA PRENSA: tres golpes. Se mantiene pulsado el botón para cargar la prensa (la barra sube) y se suelta con
// la barra dentro de la zona verde; cuanto más al centro, mejor sale el lote. Cada golpe se puntúa con TY.Minijuegos.puntuaPrensa. Al
// acabar llama a termina({ puntos }). Devuelve la función que lo para.
'use strict';
TY.minijuegos.prensa = (area, esc, ctx) => {
  const C = TY.crea, zona = C('i', { className: 'ty-zona' }), nivel = C('i', { className: 'ty-nivel' }), dicho = C('p', { className: 'ty-golpe' });
  const juguete = TY.icono(ctx.juguete, 80), boton = C('button', { className: 'ty-boton ty-principal ty-pulsa', textContent: tr('Mantén pulsado') });
  let golpe = 0, inicio = null, posicion = 0, bloqueado = false, vivo = true, raf = 0, espera = 0;
  const puntos = [];
  const prepara = () => {
    const g = esc.intentos[golpe];
    zona.style.bottom = `${(g.centro - g.ancho / 2) * 100}%`; zona.style.height = `${g.ancho * 100}%`; nivel.style.height = '0%'; juguete.style.transform = '';
    dicho.textContent = ''; ctx.marcador.textContent = tr('Golpe {n} de 3', { n: golpe + 1 }); bloqueado = false;
  };
  const sube = ahora => {
    if (inicio === null) return;
    posicion = Math.min(1, (ahora - inicio) / esc.subida);
    nivel.style.height = `${posicion * 100}%`; juguete.style.transform = `scaleY(${1 - posicion * 0.45})`;
    if (posicion >= 1) suelta(); else raf = requestAnimationFrame(sube);
  };
  const empieza = () => { if (inicio !== null || bloqueado || !vivo) return; inicio = performance.now(); TY.sonido.suena('boton'); raf = requestAnimationFrame(sube); };
  const suelta = () => {
    if (inicio === null) return;
    cancelAnimationFrame(raf); inicio = null; bloqueado = true;
    const valor = TY.Minijuegos.puntuaPrensa(posicion, esc.intentos[golpe]);
    puntos.push(valor); golpe++;
    dicho.textContent = tr(valor >= 0.9 ? '¡Perfecto!' : valor >= 0.7 ? 'Bien' : valor > 0 ? 'Casi' : 'Fallo');
    TY.sonido.suena(valor >= 0.7 ? 'pop' : 'golpe');
    espera = setTimeout(() => { if (golpe >= esc.intentos.length) { vivo = false; ctx.termina({ puntos }); } else prepara(); }, 700);
  };
  boton.onpointerdown = e => { if (boton.setPointerCapture) boton.setPointerCapture(e.pointerId); empieza(); };
  boton.onpointerup = suelta; boton.onpointercancel = suelta;
  area.append(C('div', { className: 'ty-prensa' }, C('div', { className: 'ty-prensa-cuerpo' }, juguete, C('div', { className: 'ty-medidor' }, zona, nivel)), dicho, boton));
  prepara();
  return () => { vivo = false; cancelAnimationFrame(raf); clearTimeout(espera); };
};

;
// Fans of Toys · minijuego · LIKES DEL CHAT: caen likes y mensajes del chat y se tocan al vuelo. El like vale 1, el mensaje 3 y el SPAM
// (en rojo) resta 2. Pinta el escenario de TY.Minijuegos.escenario('likes') y, al acabar, llama a termina({ puntos, maximo }). Devuelve
// la función que lo para.
'use strict';
TY.minijuegos.likes = (area, esc, ctx) => {
  const C = TY.crea, PALABRAS = ['GG', 'XD', 'POG', 'F', 'LOL'], ALTO = 46;
  let puntos = 0, vivo = true, raf = 0;
  const inicio = performance.now();
  const muestra = () => { ctx.marcador.textContent = tr('Puntos: {n}', { n: puntos }); };
  const texto = (cosa, i) => (cosa.clase === 'like' ? 'LIKE' : cosa.clase === 'chat' ? PALABRAS[i % PALABRAS.length] : 'SPAM');
  const toca = cosa => {
    if (cosa.estado !== 'cae') return;
    cosa.estado = 'hecha'; puntos += TY.Minijuegos.PUNTOS_LIKES[cosa.clase];
    TY.sonido.suena(cosa.clase === 'spam' ? 'golpe' : 'pop');
    cosa.boton.classList.add(cosa.clase === 'spam' ? 'ty-mal' : 'ty-pop'); setTimeout(() => cosa.boton.remove(), 260); muestra();
  };
  const cosas = esc.cosas.map((d, i) => {
    const cosa = { ...d, estado: 'espera', boton: C('button', { className: `ty-cosa ty-c-${d.clase}`, textContent: texto(d, i), style: `left:${d.x * 100}%` }) };
    cosa.boton.onpointerdown = () => toca(cosa);
    return cosa;
  });
  const cae = (cosa, t, alto) => {
    if (cosa.estado === 'espera' && t >= cosa.t) { cosa.estado = 'cae'; area.append(cosa.boton); }
    if (cosa.estado !== 'cae') return cosa.estado === 'espera';
    const avance = (t - cosa.t) / esc.caida;
    if (avance >= 1) { cosa.estado = 'fuera'; cosa.boton.remove(); return false; }
    cosa.boton.style.top = `${avance * (alto + ALTO) - ALTO}px`;
    return true;
  };
  const paso = ahora => {
    if (!vivo) return;
    const quedan = cosas.filter(cosa => cae(cosa, ahora - inicio, area.clientHeight)).length;
    if (quedan) raf = requestAnimationFrame(paso); else { vivo = false; ctx.termina({ puntos, maximo: esc.maximo }); }
  };
  muestra();
  raf = requestAnimationFrame(paso);
  return () => { vivo = false; cancelAnimationFrame(raf); };
};

;
// Fans of Toys · pantalla · RESULTADO DEL MES: las cuentas, una detrás de otra. Vendidas x precio = ingresos, lo que se ha gastado, el
// beneficio, la reseña de un cliente, el chat de los fans y el correo del CEO. Si el mes cierra trimestre, dice si se llega a la meta.
'use strict';
(() => {
  const C = TY.crea;
  const GASTOS = { produccion: 'Fabricar', molde: 'Molde', publicidad: 'Publicidad', almacen: 'Almacén', multa: 'Noticia' };
  const frase = (texto, nombre) => tr(texto, { juguete: nombre });

  const cuentaGrande = r => {
    const total = C('b', { textContent: '0' });
    return { total, caja: C('div', { className: 'ty-cuenta' },
      C('div', { className: 'ty-ficha ty-azul' }, C('small', { textContent: tr('Vendidas') }), C('b', { textContent: r.vendidas })),
      C('span', { className: 'ty-por', textContent: 'x' }),
      C('div', { className: 'ty-ficha ty-roja' }, C('small', { textContent: tr('Precio') }), C('b', { textContent: r.precio })),
      C('span', { className: 'ty-por', textContent: '=' }),
      C('div', { className: 'ty-ficha ty-total' }, C('small', { textContent: tr('Ingresos') }), total)) };
  };

  const porque = r => {
    const chips = r.factores.filter(f => Math.abs(f.x - 1) > .01).map(f => C('span', { className: `ty-factor ${f.x > 1 ? 'ty-sube' : 'ty-baja'}`,
      textContent: `${tr(TY.TEXTOS.factores[f.clave])} x${Math.round(f.x * 100) / 100}` }));
    return C('div', { className: 'ty-porque' },
      C('p', { textContent: tr('La gente quería {d}. Tenías {u}.', { d: r.demanda, u: r.disponibles }) + (r.sobrantes ? ' ' + tr('Sobran {n}.', { n: r.sobrantes }) : '') }),
      C('div', { className: 'ty-factores' }, ...chips),
      r.anuncioFallido ? C('p', { className: 'ty-fallo', textContent: tr('El becario publicó algo vergonzoso: el anuncio no sirvió de nada.') }) : null);
  };

  const gastos = r => C('ul', { className: 'ty-gastos' },
    ...Object.keys(GASTOS).filter(k => r.gastos[k]).map(k => C('li', {}, C('span', { textContent: tr(GASTOS[k]) }), C('b', { textContent: `-${r.gastos[k]}` }))),
    r.liquidacion ? C('li', { className: 'ty-a-favor' }, C('span', { textContent: tr('Liquidación') }), C('b', { textContent: `+${r.liquidacion}` })) : null);

  // lo que dio el minijuego del mes (si no se saltó)
  const bonus = r => {
    if (!r.bonus) return null;
    const def = TY.MINIJUEGOS[r.bonus.tipo], e = TY.Minijuegos.efecto(r.bonus, AJUSTES), n = Math.round((def.clave === 'unidades' ? e.unidades : e[def.clave] - 1) * 100);
    return C('div', { className: 'ty-bonus' }, C('small', { textContent: tr(def.nombre) + ' · ' + Math.round(r.bonus.nota * 100) + '%' }), C('b', { textContent: tr(def.premio, { n }) }));
  };

  // lo nuevo que entra en la vitrina con este mes
  const piezas = r => (r.coleccion || []).map(h => {
    const j = TY.TODOS.find(x => x.id === h.id);
    return C('div', { className: `ty-nueva ${h.tipo === 'oro' ? 'ty-es-oro' : 'ty-es-raro'}` }, TY.icono(j.id, 48),
      C('div', {}, C('small', { textContent: tr(h.tipo === 'oro' ? 'Edición dorada' : 'Juguete raro') }), C('b', { textContent: tr(j.nombre) }), C('span', { textContent: tr('Guardado en la vitrina') })));
  });

  const voces = (r, nombre) => {
    const v = r.voces, F = TY.FRASES;
    return C('div', { className: 'ty-voces' },
      C('blockquote', { className: 'ty-resena' }, frase(F.resena[v.tono][v.resena], nombre), C('cite', { textContent: tr('Reseña de un cliente') })),
      C('div', { className: 'ty-chat' }, C('small', { textContent: tr('Chat de fans') }),
        ...v.chat.map(l => C('p', {}, C('b', { textContent: `${l.usuario}: ` }), frase(F.chat[v.tono][l.frase], nombre)))),
      C('p', { className: 'ty-ceo' }, C('b', { textContent: tr('El CEO:') }), ' ' + tr(F.ceo[v.ceo.tono][v.ceo.frase])));
  };

  const cierre = c => !c ? null : C('div', { className: `ty-cierre ${c.pasa ? 'ty-pasa' : 'ty-no-pasa'}` },
    C('small', { textContent: tr('Trimestre cerrado') }), C('b', { textContent: `${c.logrado} / ${c.meta}` }),
    C('span', { textContent: tr(c.pasa ? 'Meta conseguida' : 'No llegas a la meta') }));

  const textoSeguir = (p, c) => {
    if (!c) return tr('Siguiente mes');
    if (!c.pasa) return tr('Ir al despacho del CEO');
    return p.mes >= AJUSTES.partida.meses - 1 ? tr('Cerrar el año') : tr('Elegir mejora');
  };

  // enseña los bloques uno detrás de otro, con sus sonidos
  const desfila = async (bloques, r, total, beneficio) => {
    for (const b of bloques) b.classList.add('ty-oculto');
    const sale = async (i, ms) => { bloques[i].classList.remove('ty-oculto'); await TY.espera(ms); };
    await sale(0, 250); await sale(1, 200);
    TY.sonido.suena('moneda'); await TY.cuenta(total, r.ingresos, 600);
    await sale(2, 350); await sale(3, 350);
    await sale(4, 100);
    TY.sonido.suena(r.beneficio >= 0 ? 'suma' : 'pierde'); await TY.cuenta(beneficio, Math.abs(r.beneficio), 500);
    beneficio.textContent = (r.beneficio >= 0 ? '+' : '-') + Math.abs(r.beneficio);
    for (let i = 5; i < bloques.length; i++) await sale(i, 300);
    if (r.coleccion && r.coleccion.length) TY.sonido.suena('hallazgo');
    if (r.cierre) { TY.sonido.suena(r.cierre.pasa ? 'meta' : 'despido'); if (r.cierre.pasa) TY.fondo.celebra(); }
  };

  TY.pantallas.registra('resultado', () => {
    const p = TY.sesion.partida, r = p.ultimo, j = TY.JUGUETES.find(x => x.id === r.juguete), nombre = tr(j.nombre);
    const cuenta = cuentaGrande(r), beneficio = C('b', { textContent: '0' });
    const sigue = () => { TY.sonido.suena('boton'); TY.sesion.sigue(); TY.pantallas.sigue(); };
    const bloques = [
      C('div', { className: 'ty-cabeza' }, TY.icono(j.id, 64), C('div', {}, C('h2', { textContent: nombre }), C('p', { textContent: tr('Ventas de {mes}', { mes: tr(TY.TEXTOS.meses[p.mes]) }) }))),
      cuenta.caja, porque(r), gastos(r),
      C('div', { className: `ty-beneficio ${r.beneficio >= 0 ? 'ty-gana' : 'ty-pierde'}` }, C('small', { textContent: tr('Beneficio del mes') }), beneficio),
      voces(r, nombre), bonus(r), ...piezas(r), cierre(r.cierre),
      C('button', { className: 'ty-boton ty-principal', id: 'ty-seguir', textContent: textoSeguir(p, r.cierre), onclick: sigue }),
    ].filter(Boolean);
    desfila(bloques, r, cuenta.total, beneficio);
    return C('section', { className: 'ty-pantalla ty-resultado' }, TY.hud(p), ...bloques);
  });
})();

;
// Fans of Toys · pantalla · VITRINA: lo que has conseguido y no se pierde al acabar el año. Diez ediciones doradas (se ganan vendiendo
// mucho un juguete en un año) y seis juguetes raros (errores de fábrica que a veces salen en el mes). Lo que falta sale en silueta; al
// tocar una pieza, dice qué es o cómo se consigue.
'use strict';
TY.pantallas.registra('vitrina', () => {
  const C = TY.crea, col = TY.sesion.datos.coleccion, total = TY.JUGUETES.length + TY.RAROS.length;
  const pista = (j, tipo) => (tipo === 'oro' ? tr('Véndelo hasta llegar a {n} unidades en un mismo año.', { n: j.demanda * AJUSTES.coleccion.oroVentas })
    : tr('Sale a veces en la fábrica, como error de fábrica. Fabrícalo para guardarlo.'));
  const pieza = (j, tipo) => {
    const tiene = (tipo === 'oro' ? col.oro : col.raros).includes(j.id);
    const nombre = tr(j.nombre), detalle = tipo === 'oro' ? tr('Edición dorada: vendiste muchísimos.') : tr(j.texto);
    return C('button', { className: `ty-vit ${tiene ? (tipo === 'oro' ? 'ty-es-oro' : 'ty-es-raro') : 'ty-bloqueada'}`,
      onclick: () => { TY.sonido.suena('carta'); TY.aviso(tiene ? nombre : '???', tiene ? detalle : pista(j, tipo)); } },
      TY.icono(j.id, 56), C('small', { textContent: tiene ? nombre : '???' }));
  };
  const seccion = (titulo, lista, tipo) => [C('h3', { className: 'ty-vit-titulo', textContent: tr(titulo) }), C('div', { className: 'ty-vit-rejilla' }, ...lista.map(j => pieza(j, tipo)))];
  return C('section', { className: 'ty-pantalla ty-vitrina' },
    C('h2', { className: 'ty-titulo', textContent: tr('Vitrina') }),
    C('p', { className: 'ty-sub', textContent: tr('{n} de {t} piezas', { n: TY.Coleccion.cuantos(col), t: total }) }),
    ...seccion('Ediciones doradas', TY.JUGUETES, 'oro'), ...seccion('Juguetes raros', TY.RAROS, 'raro'),
    C('div', { className: 'ty-botones' }, C('button', { className: 'ty-boton ty-azul', id: 'ty-vit-volver', textContent: tr('Volver'), onclick: () => { TY.sonido.suena('boton'); TY.pantallas.ve('inicio'); } })));
});

;
// Fans of Toys · adaptador · TUTORIAL: el tutorial guiado de la primera partida. Sobre la pantalla aparece un velo con un agujero
// iluminado en lo que se explica y un globo con el texto (TY.TUTORIAL tiene los pasos de cada pantalla). Solo sale mientras la cuenta
// no lo haya visto (TY.sesion.datos.tutorialVisto) y solo en el primer mes: se acaba al cerrar el primer resultado o con «Saltar».
// TY.pantallas.ve llama a TY.tutorial.alMostrar(pantalla) cada vez que cambia de pantalla.
'use strict';
TY.tutorial = (() => {
  const C = TY.crea;
  let capa = null, vivo = 0;   // `vivo` sube con cada cierre: un tutorial que esperaba su turno se da cuenta de que ya no toca

  const cierra = () => { if (capa) capa.remove(); capa = null; vivo++; };
  const pasosDe = nombre => {
    const p = TY.sesion.partida, lista = TY.TUTORIAL[nombre];
    if (!p || !lista || TY.sesion.datos.tutorialVisto) return null;
    return (nombre === 'mejora' ? p.fase === 'director' : p.mes === 0) ? lista : null;
  };

  // el globo arriba o abajo del objetivo, según dónde esté; sin objetivo, en el centro
  const coloca = (paso, foco, globo, velo) => {
    const objetivo = paso.objetivo && document.querySelector(paso.objetivo);
    velo.classList.toggle('ty-tuto-sin', !objetivo);
    foco.style.display = objetivo ? '' : 'none';
    globo.style.cssText = '';
    if (!objetivo) return;
    objetivo.scrollIntoView({ block: 'center' });
    const esc = document.getElementById('ty-escenario').getBoundingClientRect(), r = objetivo.getBoundingClientRect();
    Object.assign(foco.style, { left: `${r.left - esc.left - 5}px`, top: `${r.top - esc.top - 5}px`, width: `${r.width + 10}px`, height: `${r.height + 10}px` });
    if (r.top - esc.top > esc.height / 2) globo.style.bottom = `${esc.bottom - r.top + 14}px`; else globo.style.top = `${r.bottom - esc.top + 14}px`;
  };

  const muestra = (nombre, lista) => {
    let i = 0;
    const velo = C('div', { className: 'ty-tuto' }), foco = C('div', { className: 'ty-tuto-foco' }), globo = C('div', { className: 'ty-tuto-globo' });
    const termina = () => { cierra(); if (nombre === 'resultado') TY.sesion.marcaTutorial(true); };
    const salta = () => { TY.sonido.suena('boton'); cierra(); TY.sesion.marcaTutorial(true); };
    const pinta = () => {
      const paso = lista[i], ultimo = i === lista.length - 1;
      globo.replaceChildren(C('small', { textContent: `${i + 1} / ${lista.length}` }), C('h3', { textContent: tr(paso.titulo) }), C('p', { textContent: tr(paso.texto) }),
        C('div', { className: 'ty-tuto-botones' },
          C('button', { className: 'ty-boton ty-principal', id: 'ty-tuto-sigue', textContent: tr(ultimo ? 'Entendido' : 'Siguiente'), onclick: () => { TY.sonido.suena('boton'); if (ultimo) termina(); else { i++; pinta(); } } }),
          C('button', { className: 'ty-tuto-saltar', id: 'ty-tuto-salta', textContent: tr('Saltar tutorial'), onclick: salta })));
      coloca(paso, foco, globo, velo);
    };
    velo.append(foco, globo);
    document.getElementById('ty-escenario').append(velo);
    capa = velo;
    pinta();
  };

  return {
    alMostrar(nombre) {
      cierra();
      const lista = pasosDe(nombre), mio = vivo;
      if (!lista) return;
      const arranca = () => { if (mio === vivo) muestra(nombre, lista); };
      // en el resultado las cuentas salen una a una: se espera a que estén
      if (nombre === 'resultado' && TY.animado) setTimeout(arranca, 2800); else requestAnimationFrame(arranca);
    },
    repite() { TY.sesion.marcaTutorial(false); },
    get activo() { return !!capa; },
  };
})();

;
// Fans of Toys · pantalla · FIN DEL AÑO: despedido o ascendido, las cifras del año, el récord y lo nuevo que se abre en el catálogo
// para la próxima partida.
'use strict';
TY.pantallas.registra('fin', () => {
  const C = TY.crea, p = TY.sesion.partida, c = TY.sesion.cierre || { nivelAntes: 0, nivel: 0, esRecord: false }, gana = p.fin.tipo === 'ascendido';
  const sobran = Object.values(p.stock).reduce((n, u) => n + u, 0);
  const nuevos = [...TY.JUGUETES, ...TY.MEJORAS].filter(x => x.desde > c.nivelAntes && x.desde <= c.nivel);
  const otra = () => { TY.sonido.suena('produce'); TY.sesion.empieza(); TY.pantallas.sigue(); };
  return C('section', { className: `ty-pantalla ty-fin ${gana ? 'ty-fin-gana' : 'ty-fin-pierde'}` },
    C('h1', { className: 'ty-sello-grande', textContent: tr(gana ? 'Ascendido' : 'Despedido') }),
    C('p', { className: 'ty-sub', textContent: tr(gana ? 'Has cerrado el año fiscal. Te suben a la planta 40. La meta del año que viene, también.'
      : 'El consejo te desea mucha suerte en tus nuevos proyectos. Lejos de la Torre.') }),
    C('ul', { className: 'ty-cifras' },
      C('li', {}, C('span', { textContent: tr('Beneficio del año') }), C('b', { textContent: p.beneficioTotal })),
      C('li', {}, C('span', { textContent: tr('Trimestres superados') }), C('b', { textContent: `${p.fin.trimestres} / 4` })),
      C('li', { className: c.esRecord ? 'ty-nuevo-record' : '' }, C('span', { textContent: tr(c.esRecord ? 'Nuevo récord' : 'Récord') }), C('b', { textContent: TY.sesion.datos.record }))),
    sobran > 20 ? C('p', { className: 'ty-vertedero', textContent: tr('Han sobrado {n} juguetes. El CEO propone «una solución creativa de inventario»: el vertedero.', { n: sobran }) }) : null,
    nuevos.length ? C('div', { className: 'ty-carta ty-nuevos' }, C('h3', { textContent: tr('Nuevo en el catálogo') }), ...nuevos.map(x => C('p', { textContent: tr(x.nombre) }))) : null,
    C('div', { className: 'ty-botones' },
      C('button', { className: 'ty-boton ty-principal', id: 'ty-otra', textContent: tr('Otro año'), onclick: otra }),
      C('button', { className: 'ty-boton ty-azul', textContent: tr('Inicio'), onclick: () => { TY.sonido.suena('boton'); TY.pantallas.ve('inicio'); } })));
});

;
// Fans of Toys · adaptador · GANCHOS DE PRUEBA (TY.dev): lo que usan el smoke-test y los probadores para mirar y mover la partida sin
// tocar la pantalla. Solo lee o llama a la sesión: no tiene reglas propias.
'use strict';
TY.dev = {
  estado: () => ({ pantalla: TY.pantallas.actual, partida: TY.sesion.partida, datos: TY.sesion.datos }),
  sinAnimaciones() { TY.animado = false; },
  // juega sola hasta la fase que se pida (o hasta el final), con la jugada más sencilla
  avanza(hastaFase) {
    for (let i = 0; i < 80; i++) {
      const p = TY.sesion.partida;
      if (!p || p.fase === 'fin' || p.fase === hastaFase) break;
      if (p.fase === 'director' || p.fase === 'mejora') TY.sesion.eligeMejora(p.ofertaMejoras[0]);
      else if (p.fase === 'noticia') TY.sesion.decideNoticia(0);
      else if (p.fase === 'resultado') TY.sesion.sigue();
      else TY.sesion.produce({ juguete: p.oferta[0], cantidad: TY.juego.plan(p, { juguete: p.oferta[0], cantidad: 'poca', precio: 'normal', publicidad: 'nada' }).puede ? 'poca' : 'nada', precio: 'normal', publicidad: 'nada' });
    }
    TY.pantallas.sigue();
  },
};

;
// Fans of Toys · PRINCIPAL: la composición. Crea el juego con sus datos, el almacén, la sesión y el fondo, y enseña la primera pantalla.
// Es el único archivo que conoce todas las piezas; las pantallas se apuntan solas. Prototipo solo para la alfa: fuera de la alfa y del
// modo desarrollo no arranca y enseña un aviso.
'use strict';
TY.abierto = () => !!(NUCLEO.alfa || NUCLEO.desarrollo);

TY.compone = () => {
  TY.juego = TY.creaJuego({ reglas: AJUSTES, juguetes: TY.JUGUETES, mejoras: TY.MEJORAS, noticias: TY.NOTICIAS, frases: TY.FRASES });
  TY.almacen = TY.creaAlmacenLocal(AJUSTES.guardado, localStorage);
  TY.sesion = TY.creaSesion({ almacen: TY.almacen, juego: TY.juego, semilla: () => (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0, nivelMaximo: AJUSTES.nivelMaximo });
  TY.fondo = TY.creaFondo(document.getElementById('ty-fondo'));
};

TY.quitaCarga = () => {
  const carga = document.getElementById('ty-carga');
  if (carga) carga.remove();
  NUCLEO.listo();   // la splash de core espera a esto para irse
};

TY.arranca = () => {
  if (!TY.abierto()) {   // la release: el prototipo no se enseña todavía
    TY.capa().append(TY.crea('section', { className: 'ty-pantalla ty-inicio' }, TY.crea('h1', { className: 'ty-logo' }, TY.crea('b', { textContent: TY.TEXTOS.juego })),
      TY.crea('p', { className: 'ty-lema', textContent: tr('Este prototipo está en obras. Vuelve pronto.') })));
    return TY.quitaCarga();
  }
  TY.compone();
  window.enPartida = () => TY.pantallas.enPartida();   // core pregunta con este nombre si se está jugando
  TY.pantallas.ve('inicio');
  TY.quitaCarga();
  let ultimo = 0;
  const fotograma = ms => {   // el fondo se repinta 15 veces por segundo: de sobra para una pintura lenta
    if (ms - ultimo > 66 && !document.hidden) { ultimo = ms; TY.fondo.pinta(ms / 1000); }
    requestAnimationFrame(fotograma);
  };
  requestAnimationFrame(fotograma);
  setInterval(() => { try { musicUpdate(); } catch (e) { console.error(e); } }, 300);   // la música nunca debe parar el juego
};
TY.arranca();
