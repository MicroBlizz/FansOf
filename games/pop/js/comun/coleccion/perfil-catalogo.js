// Fans of Pop · CATÁLOGO DEL PERFIL DE JUGADOR (tarea #41, ADR 130): qué se puede elegir para lucir en el VS. Solo datos.
// Los precios en perlas por tipo están en PP_CFG.perfil (js/comun/partida/ajustes.js); las reglas, en js/comun/coleccion/perfil.js; el dibujo, en js/comun/coleccion/pintar-perfil.js.
// `serie: true` = viene gratis con el juego (Pepins, 17-11-2026: Lola, un marco sencillo, una frase, un título, una pegatina y el fondo
// del Jardín; el efecto y la entrada normales). Los personajes son los amigos rescatables (PP_SLIME_IDS): gratis si ya lo rescataste.
// Arte de Yoshi (nodo n11, elegido por Pepins el 19-11-2026; recortes de herramientas/comfyui/pop/preparar_perfil.py): `img` de un marco es el adorno
// de sus esquinas (pf-*; el borde lo pinta el juego y `adorno` es el de repuesto dibujado por código), las pegatinas son pegatinas de verdad (pg-*) y
// `img` de una entrada es lo que acompaña al panel al llegar (en-*). Los efectos de pop siguen por código: esperan a la tarea #110.
'use strict';
// los premios del pasaporte (tarea #152, A12; js/comun/retos/retos-datos.js): `logro` es el de la región entera y `pasaporte` dice de dónde
// sale; para todos desde el 05-12-2026 (tarea 624), como los retos. Su marco lleva en las esquinas un sello de su región
const PP_PERFIL_CAT = Object.freeze({
  marco: [
    { id: 'sencillo', nombre: 'Sencillo', colores: ['#ffffff', '#ffd1ec'], serie: true },
    { id: 'flores', nombre: 'Flores', colores: ['#ffe3f1', '#ff8cc6'], adorno: 'flor', img: 'pf-flor' },
    { id: 'corazones', nombre: 'Corazones', colores: ['#ffd9e2', '#ff5d8f'], adorno: 'corazon', img: 'pf-corazon' },
    { id: 'estrellas', nombre: 'Estrellas', colores: ['#fff4c4', '#ffc22e'], adorno: 'estrella', img: 'pf-estrella' },
    { id: 'menta', nombre: 'Menta', colores: ['#d9fff0', '#3fcf98'], adorno: 'punto', img: 'pf-menta' },
    { id: 'arcoiris', nombre: 'Arcoíris', colores: ['#ff8a8a', '#ffd166', '#7be0a0', '#7ec8ff', '#ff9ad5'], adorno: 'arcoiris', img: 'pf-arcoiris' },
    { id: 'perlas', nombre: 'Perlas', colores: ['#fff8fc', '#e8c9ff'], adorno: 'perla', img: 'pf-perla' },
    // el de la raid (tarea 448): no se vende; es tuyo al cobrar una raid con 1.000 pops o más. El servidor lo apunta como 'raid-<semana>'
    // (`pref`: todos los que empiezan así son este) y en sus esquinas va el jefe CEO, el dibujo del juego
    { id: 'dulce-hogar', nombre: 'Dulce Hogar', colores: ['#ffe3f1', '#ff8cc6', '#ffd166'], adorno: 'corazon', img: 'f-mariposa', logro: 'pasaporte-r1', pasaporte: 1 },
    // el de la región 2 lleva en las esquinas el arcoíris del camino del Prado (cm-prado-adorno-1): por eso ese dibujo del camino está también en PP_IMG_PERFIL
    { id: 'valle', nombre: 'Valle Arcoíris', colores: ['#ff8a8a', '#ffd166', '#7be0a0', '#7ec8ff', '#ff9ad5'], adorno: 'arcoiris', img: 'cm-prado-adorno-1', logro: 'pasaporte-r2', pasaporte: 2 },
    // el del Mundo Píxel (tarea 717; para todos desde la tarea 621)
    { id: 'pixel', nombre: 'Mundo Píxel', colores: ['#7ec8ff', '#3fcf98', '#ffd166'], adorno: 'estrella', logro: 'pasaporte-r3', pasaporte: 3 },
    // el del Espacio Profundo (tarea 753; estrellas con los colores del espacio, elegido por Pepins): `alfa` hasta que la región se abra (755)
    { id: 'espacio-profundo', nombre: 'Espacio Profundo', colores: ['#7ec8ff', '#ff6fae', '#3fcf98'], adorno: 'estrella', logro: 'pasaporte-r4', pasaporte: 4, alfa: true },
    { id: 'estaciones', nombre: 'Las Estaciones', colores: ['#ffb347', '#ff8fc8', '#7be0a0', '#7ec8ff'], adorno: 'estrella', logro: 'pasaporte-r5', pasaporte: 5, alfa: true },
    { id: 'mundo-fans', nombre: 'Mundo Fans Of', colores: ['#ff6fae', '#ffd166', '#3fcf98', '#7a6bff'], adorno: 'corazon', logro: 'pasaporte-r6', pasaporte: 6, alfa: true },
    // los de la región 6 (tarea 744): uno por mundo, al ganar su jefe en pesadilla (premios-mundo.js; `mundo`: su etiqueta y su aviso en el perfil)
    { id: 'jefe-colados', nombre: 'Andén nocturno', colores: ['#2f3f8f', '#7ec8ff', '#ffd166'], adorno: 'punto', logro: 'pes-51', mundo: 51, alfa: true },
    { id: 'jefe-archivo', nombre: 'Carpeta sellada', colores: ['#f5d9a8', '#c98a5a', '#e0533f'], adorno: 'punto', logro: 'pes-52', mundo: 52, alfa: true },
    { id: 'jefe-chatarra', nombre: 'Imán espacial', colores: ['#c9d2e8', '#8a5cd6', '#e8364f'], adorno: 'estrella', logro: 'pes-53', mundo: 53, alfa: true },
    { id: 'jefe-altar', nombre: 'Runas encendidas', colores: ['#ffd64a', '#ff9f45', '#7a3fb0'], adorno: 'perla', logro: 'pes-54', mundo: 54, alfa: true },
    { id: 'jefe-circuito', nombre: 'Bandera a cuadros', colores: ['#ffffff', '#e0533f', '#33304a'], adorno: 'punto', logro: 'pes-55', mundo: 55, alfa: true },
    { id: 'jefe-horda', nombre: 'Pradera salvaje', colores: ['#c8f08a', '#5fbf7a', '#ffb347'], adorno: 'flor', logro: 'pes-56', mundo: 56, alfa: true },
    { id: 'jefe-cielo', nombre: 'Islas flotantes', colores: ['#d9f4ff', '#45a9f0', '#7be0a0'], adorno: 'estrella', logro: 'pes-57', mundo: 57, alfa: true },
    { id: 'jefe-serpiente', nombre: 'Escamas de oro', colores: ['#ffe07a', '#3fb57a', '#1f7a55'], adorno: 'perla', logro: 'pes-58', mundo: 58, alfa: true },
    { id: 'jefe-laberinto', nombre: 'Almenas', colores: ['#b8c0e0', '#5a6fd6', '#ff8a2a'], adorno: 'punto', logro: 'pes-59', mundo: 59, alfa: true },
    { id: 'jefe-jefazo', nombre: 'Corona del Jefazo', colores: ['#fff3a0', '#f0a400', '#c43a84'], adorno: 'estrella', logro: 'pes-60', mundo: 60, alfa: true },
    // el de la agenda de Lola (tarea 823): lo da el cofre de la agenda completa; en el borde, el sello del pasaporte de cada mundo como medalla
    // (`sellos`: lo pinta js/comun/coleccion/pintar-perfil.js; `agenda`: su etiqueta y su aviso en el perfil)
    { id: 'agenda', nombre: 'Agenda de Lola', colores: ['#ffd166', '#ff8cc6', '#7ec8ff', '#7be0a0'], sellos: true, logro: 'agenda', agenda: true },
    // el de las 60 medallas de los logros (tarea #1013)
    { id: 'medallas', nombre: 'Todas las medallas', colores: ['#ffe07a', '#ffc93c', '#ff8fc8', '#7ec8ff'], adorno: 'estrella', logro: 'medalla-todas', alfa: true },
    // el del Mundo de Nieve (tarea 857, tramo 36 del evento): no se vende; es tuyo cuando el evento te lo entrega (SAVE.evento.exclusivos; yo.evento, ppEventoPerfil en
    // js/comun/evento/evento-catalogo.js; sin `logro`: el servidor aún no lo conoce). `evento`: su etiqueta y su aviso en el perfil. `alfa`: el evento solo sale en la alfa y en desarrollo
    { id: 'acebo', nombre: 'Marco de acebo', colores: ['#d83a4a', '#2fa24f', '#ffd166'], adorno: 'acebo', img: 'pf-acebo', evento: true, premio: true },
    { id: 'raid', pref: 'raid-', nombre: 'Raid', colores: ['#fff3a0', '#ffc22e', '#ff8a2a'], adorno: 'estrella', img: 'sl-ceo' },
  ],
  frase: [
    { id: 'hola', texto: '¡A por todas!', serie: true },
    { id: 'plop', texto: '¡Plop, plop, plop!' },
    { id: 'suerte', texto: '¡Que gane el más pop!' },
    { id: 'calma', texto: 'Respira y haz pop.' },
    { id: 'reto', texto: '¿De verdad quieres jugar?' },
    { id: 'merienda', texto: 'Juego y me voy a merendar.' },
    { id: 'capibara', texto: 'Hoy vengo en modo capibara.' },
  ],
  titulo: [
    { id: 'aprendiz', texto: 'Aprendiz de pop', serie: true },
    { id: 'burbujas', texto: 'Maestría en burbujas' },
    { id: 'jefa', texto: 'Mandamás de las burbujas' },
    { id: 'nube', texto: 'Cabeza en las nubes' },
    { id: 'dulce', texto: 'Pura chuche' },
    { id: 'imparable', texto: 'Imparable' },
    // de logro (tarea 396): no se venden; son tuyos al conseguir su logro de combo (js/comun/combos/combos.js) y salen con candado hasta entonces
    { id: 'combo8', texto: 'Combo infinito', logro: 'x8' },
    { id: 'pesadilla5', texto: 'Pesadilla en cadena', logro: 'p5' },
    // los de las medallas de oro (tarea #1013, js/comun/logros/logros-reglas.js): `alfa` mientras los logros no se abran a todos
    { id: 'cazaestrellas', texto: 'Cazaestrellas', logro: 'medalla-estrellas', alfa: true },
    { id: 'trotamundos', texto: 'Trotamundos', logro: 'medalla-nivel', alfa: true },
    { id: 'iman', texto: 'Imán de amigos', logro: 'medalla-amigos', alfa: true },
    { id: 'rompejefes', texto: 'Terror de jefes', logro: 'medalla-jefes', alfa: true },
    // los de la región 6 (tarea 744): uno al pasar cada mundo (premios-mundo.js)
    { id: 'mundo-colados', texto: 'Cazacolados', logro: 'mundo-51', mundo: 51, alfa: true },
    { id: 'mundo-archivo', texto: 'Sin papeleo pendiente', logro: 'mundo-52', mundo: 52, alfa: true },
    { id: 'mundo-chatarra', texto: 'Chatarra con estilo', logro: 'mundo-53', mundo: 53, alfa: true },
    { id: 'mundo-altar', texto: 'Luz de las runas', logro: 'mundo-54', mundo: 54, alfa: true },
    { id: 'mundo-circuito', texto: 'Derrape perfecto', logro: 'mundo-55', mundo: 55, alfa: true },
    { id: 'mundo-horda', texto: 'Horda domada', logro: 'mundo-56', mundo: 56, alfa: true },
    { id: 'mundo-cielo', texto: 'Vuelo en espejo', logro: 'mundo-57', mundo: 57, alfa: true },
    { id: 'mundo-serpiente', texto: 'Encantadora de serpientes', logro: 'mundo-58', mundo: 58, alfa: true },
    { id: 'mundo-laberinto', texto: 'Torre en guardia', logro: 'mundo-59', mundo: 59, alfa: true },
    { id: 'mundo-jefazo', texto: 'Por encima del Jefazo', logro: 'mundo-60', mundo: 60, alfa: true },
  ],
  pegatina: [
    { id: 'corazon', img: 'pg-corazon', serie: true },
    { id: 'unicornio', img: 'pg-unicornio' }, { id: 'capibara', img: 'pg-capibara' }, { id: 'arcoiris', img: 'pg-arcoiris' },
    { id: 'gatito', img: 'pg-gatito' }, { id: 'conejito', img: 'pg-conejito' }, { id: 'cupcake', img: 'pg-cupcake' },
    { id: 'helado', img: 'pg-helado' }, { id: 'donut', img: 'pg-donut' }, { id: 'piruleta', img: 'pg-piruleta' },
    // las 6 de gestos de duelo (Pepins, 19-11-2026; en el servidor desde el SQL 165)
    { id: 'guay', img: 'pg-guay' }, { id: 'burla', img: 'pg-burla' }, { id: 'llanto', img: 'pg-llanto' },
    { id: 'risa', img: 'pg-risa' }, { id: 'susto', img: 'pg-susto' }, { id: 'campeona', img: 'pg-campeona' },
    // la de la burbuja sorpresa de la raid (tarea 626): `premio` = no se vende; es tuya cuando el servidor apunta su reclamo al ganarla (servidor/253).
    // `alfa`: ninguna raid de la release tiene sorpresas aún, así que en la lista del perfil solo sale en la alfa y en desarrollo, o si ya la tienes (perfil.js visible)
    // Hasta que Yoshi la pinte, `repuesto`: una burbuja arcoíris con brillitos dibujada por código (ppPfPegatina, js/comun/coleccion/pintar-perfil.js)
    { id: 'arcoiris-raid', nombre: 'Arcoíris de la raid', premio: true, repuesto: 'arcoiris', alfa: true },
    // las del café (tarea 415, ADR 401): no se venden con perlas; son tuyas con su reclamo ('fijo:perfil:pegatina:<id>', servidor/304). La taza viene también con los
    // churros (`tambien`). `alfa`: hasta abrir el flag `pop-ofertas-apoyo` salen en la lista solo en la alfa y en desarrollo, o si ya las tienes. Imagen de Yoshi
    // (of-cafe y of-churros, img-liso/) cuando llegue; hasta entonces `repuesto`: la taza y los churros dibujados por código (js/comun/dibujo/apoyo-dibujos.js)
    { id: 'cafe', nombre: 'Café', img: 'of-cafe', premio: true, tambien: 'churros', repuesto: 'taza', alfa: true },
    // el duende del Mundo de Nieve (tarea 857, tramo 10 del evento; su exclusivo 'avatar:duende'): una pegatina con el gorro de duende, de premio como las de arriba. `repuesto`:
    // dibujada por código (ppPfPegatina) hasta que Yoshi pinte su `img`. Es tuya cuando el evento te la entrega (yo.evento); `alfa`, como el evento
    { id: 'duende', nombre: 'Duende', img: 'pg-duende', repuesto: 'duende', evento: true, premio: true },
    { id: 'ceonavidad', nombre: 'CEO Papá Noel', img: 'pg-ceonavidad', repuesto: 'duende', evento: true, premio: true },
    { id: 'churros', nombre: 'Churros', img: 'of-churros', premio: true, repuesto: 'churros', alfa: true },
  ],
  efecto: [
    { id: 'normal', nombre: 'Normal', serie: true },
    { id: 'corazones', nombre: 'Corazones', color: '#ff5d8f' },
    { id: 'estrellas', nombre: 'Estrellas', color: '#ffc22e' },
    { id: 'confeti', nombre: 'Confeti', color: '#7ec8ff' },
    { id: 'burbujitas', nombre: 'Burbujitas', color: '#9fe8ff' },
  ],
  fondo: [
    { id: 'jardin', img: 'fondo-jardin', serie: true },
    { id: 'pasteleria', img: 'fondo-pasteleria' }, { id: 'heladeria', img: 'fondo-heladeria' }, { id: 'playa', img: 'fondo-playa' },
    { id: 'feria', img: 'fondo-feria' }, { id: 'nubes', img: 'fondo-nubes' }, { id: 'bosque', img: 'fondo-bosque' },
    { id: 'mar', img: 'fondo-mar' }, { id: 'sakura', img: 'fondo-sakura' }, { id: 'espacio', img: 'fondo-espacio' },
    // las postales del pasaporte (Pepins, 04-12-2026): la del Valle es el fondo de la Cascada Arcoíris; la de Dulce Hogar, la casita de
    // tarta que pintó Yoshi para ella (tarea 562; img-liso/postal-dulce-hogar.png, sale en la primera tanda)
    { id: 'postal-dulce-hogar', nombre: 'Postal de Dulce Hogar', img: 'postal-dulce-hogar', logro: 'pasaporte-r1', pasaporte: 1 },
    { id: 'postal-valle', nombre: 'Postal del Valle Arcoíris', img: 'fondo-cascada', logro: 'pasaporte-r2', pasaporte: 2 },
    { id: 'postal-pixel', nombre: 'Postal del Mundo Píxel', img: 'fondo-castillo', logro: 'pasaporte-r3', pasaporte: 3 },   // el Castillo Píxel (tarea 717)
    // la postal B de Yoshi (tarea 753; herramientas/comfyui/pop/preparar_region4.py), que solo se carga en pruebas (js/comun/dibujo/sprites.js)
    { id: 'postal-espacio-profundo', nombre: 'Postal del Espacio Profundo', img: 'postal-espacio-profundo', logro: 'pasaporte-r4', pasaporte: 4, alfa: true },
    { id: 'postal-estaciones', nombre: 'Postal de las Estaciones', img: 'postal-estaciones', logro: 'pasaporte-r5', pasaporte: 5, alfa: true },
    { id: 'postal-mundo-fans', nombre: 'Postal del Mundo Fans Of', img: 'fondo-jefazo', logro: 'pasaporte-r6', pasaporte: 6, alfa: true },
    // el fondo de cada mundo de la región 6 (tarea 744): al pasarlo (premios-mundo.js)
    { id: 'mundo-colados', img: 'fondo-colados', logro: 'mundo-51', mundo: 51, alfa: true },
    { id: 'mundo-archivo', img: 'fondo-archivo', logro: 'mundo-52', mundo: 52, alfa: true },
    { id: 'mundo-chatarra', img: 'fondo-chatarra', logro: 'mundo-53', mundo: 53, alfa: true },
    { id: 'mundo-altar', img: 'fondo-altar', logro: 'mundo-54', mundo: 54, alfa: true },
    { id: 'mundo-circuito', img: 'fondo-circuito', logro: 'mundo-55', mundo: 55, alfa: true },
    { id: 'mundo-horda', img: 'fondo-horda', logro: 'mundo-56', mundo: 56, alfa: true },
    { id: 'mundo-cielo', img: 'fondo-cielo', logro: 'mundo-57', mundo: 57, alfa: true },
    { id: 'mundo-serpiente', img: 'fondo-serpiente', logro: 'mundo-58', mundo: 58, alfa: true },
    { id: 'mundo-laberinto', img: 'fondo-laberinto', logro: 'mundo-59', mundo: 59, alfa: true },
    { id: 'mundo-jefazo', img: 'fondo-jefazo', logro: 'mundo-60', mundo: 60, alfa: true },
  ],
  entrada: [
    { id: 'normal', nombre: 'Normal', serie: true },
    { id: 'salto', nombre: 'De un salto', img: 'en-polvo' },
    { id: 'giro', nombre: 'Girando', img: 'en-estrellitas' },
    { id: 'nube', nombre: 'En una nube', img: 'en-nube' },
  ],
});
