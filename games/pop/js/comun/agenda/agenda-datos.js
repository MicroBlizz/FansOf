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
      p('racha', 'Racha', 'i-racha'), p('jefe', 'Nivel jefe', 'sl-ceo'),
      p('cositas', 'Cositas que hacen pop', 'i-moneda'), p('dorado', 'El nivel dorado', 'i-moneda'), p('zoom', 'Tableros grandes: zoom', 'i-mano'),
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
    // el Pueblo de las Estaciones (región 5, tarea 951): solo en pruebas (ppEsPruebas) hasta que la región se abra a todos
    cap('pueblo', 'Pueblo de las Estaciones', 'f-nevada-copo', '#b9e6a8', [
      p('w41n1', 'La burbuja gigante', 'f-nevada-copo'),
      p('w42n1', 'Gigante de chocolate', 'f-chocolate-cacao'),
      p('w43n1', 'Salpica al romperse', 'f-relojes-engranaje'),
      p('w44n1', 'Dos gigantes', 'f-carrusel-caballo'),
      p('w45n1', 'Té y tres golpes', 'f-te-hoja'),
      p('w46n1', 'La granja', 'f-granja-espiga'),
      p('w47n1', 'Otoño', 'f-otono-bellota'),
      p('w48n1', 'Noche de luna', 'f-luna-farol'),
      p('w49n1', 'Las cometas', 'f-cometas-cometa'),
      p('w50n1', 'El CEO del árbol', 'f-arbol-columpio'),
      p('r5_gigante', 'Compañeros de la gigante', 'sl-bufandin'),
      p('mec_bola', 'La bola de nieve', 'i-copo'), p('mec_carrusel', 'El carrusel', 'f-arbol-columpio'),
      p('mec_tetera', 'La tetera', 'i-estrella'),
    ], 'pueblo'),
    // Mundo Fans Of (región 6, tarea 744): solo en pruebas (ppEsPruebas)
    cap('fans', 'Mundo Fans Of', 'f-colados-linterna', '#ffc4e1', [
      p('mec_camuflaje', 'Los colados', 'f-colados-linterna'), p('mec_orden', 'El papeleo', 'f-archivo-sello'),
      p('mec_grua', 'La grúa imán', 'f-chatarra-tuerca'), p('mec_muralla', 'La muralla', 'f-altar-antorcha'),
      p('mec_charco', 'Los charcos', 'f-circuito-kart'), p('mec_horda', 'Subir de nivel', 'f-horda-carta'),
      p('mec_espejo', 'Las islas espejo', 'f-cielo-isla'), p('mec_serpiente', 'La serpiente', 'f-serpiente-manzana'),
      p('mec_torre', 'Tu torre', 'f-laberinto-torre'), p('mec_cartas', 'Las cartas', 'f-jefazo-carta'),
    ], 'fans'),
    cap('companeros', 'Compañeros', 'pg-gatito', '#8eeee4', [
      p('amigo', 'Tu amigo', 'sl-osito'), p('saltosGrande', 'Tableros grandes', 'sl-bunny'), p('arcoiris', 'La burbuja arcoíris', 'pg-arcoiris'), p('escondidos', 'Compañeros escondidos', 'sl-bunny'),
      p('llegada', 'Llega tu equipo', 'sl-bunny'), p('llegadaEquipo', 'Mi equipo', 'bi-companeros'), p('equipoToca', 'Tu equipo', 'bi-companeros'), p('equipoLleno', 'Equipo lleno', 'sl-panda'), p('companeroAnima', 'Tu compañero te da pistas', 'sl-becario'),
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
      p('memoriaDificil', 'Memoria difícil', 'sl-hada'), p('relax', 'Modo relax', 'i-burbujas'), p('crea', 'Crea tu nivel', 'i-burbujas'), p('creaCohete', 'Tus cohetes', 'i-cohete'), p('pareja', 'Jugar en pareja', 'i-burbujas'), p('diario', 'Tablero del día', 'i-burbujas'), p('excursion', 'Excursiones', 'i-regalo'), p('traje', 'Gorros', 'i-regalo'), p('casita', 'La casita', 'i-regalo'), p('raid', 'La raid', 'sl-ceo-ko'), p('raidCerca', 'Toques de la raid', 'i-mano'),
      p('raidSinToques', 'Sin toques en la raid', 'pg-susto'), p('raidJefe', 'El jefe de la raid', 'sl-ceo-pelea'),
      p('raidDeposito', 'Los 100 toques de la raid', 'i-mano'), p('raidCaramelo', 'Burbuja de caramelo', 'f-caramelo'), p('raidPinchos', 'Burbuja de pinchos', 'sl-erizo'),
      p('raidCristal', 'Burbuja de cristal', 'f-cristal'), p('raidSorpresa', 'Burbuja sorpresa', 'i-regalo'),
      p('raidHielo', 'Burbuja de hielo', 'i-copo'), p('raidBurbujeante', 'Perlas del mar', 'i-burbujas'), p('raidPetalo', 'Pétalo de la raid', 'i-petalo'),
      p('raidMolinillo', 'Molinillo', 'i-estrella'), p('raidCohete', 'Cohete de la raid', 'i-cohete'), p('raidConcha', 'Concha con perlita', 'i-concha'),
      p('carrera', 'La carrera de globos', 'fe-globo-rosa'),
    ]),
    cap('retos', 'Retos y pasaporte', 'i-estrella', '#b9f5a0', [
      p('retosMapa', 'Retos del mundo', 'i-estrella'), p('retos', 'Premios de los retos', 'i-cofre'), p('pasaporte', 'El pasaporte', 'postal-dulce-hogar'), p('logros', 'Mis logros', 'i-estrella'),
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
