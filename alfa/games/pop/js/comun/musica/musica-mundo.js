// Fans of Pop · LA CANCIÓN DE CADA MUNDO (tarea 429, ADR 299): en el camino de un mundo y en sus niveles suena la suya en vez de la del menú.
// Las canciones están en core (core/js/serie/musica-mundos/, 'mundo-<clave>' en TRACKS); la clave es el fondo del mundo sin «fondo-»
// (así no depende del orden de los mundos). Abierta para todos desde el 05-12-2026 (Pepins, tarea 624); el flag 'musica-mundos' la cierra de golpe.
'use strict';
const ppMusicaMundosActiva = () => typeof NUCLEO !== 'undefined' && NUCLEO.flag('musica-mundos', 'Pop: una canción por mundo (tareas 429 y 624)', true);
// el nombre de la canción del mundo m (índice de PP_MUNDOS), o null si no tiene
function ppCancionDe(m) {
  const w = m == null ? null : PP_MUNDOS[m], nombre = w && w.fondo ? 'mundo-' + w.fondo.replace(/^fondo-/, '') : null;
  return nombre && TRACKS[nombre] ? nombre : null;
}
// lo que debe sonar: donde iba la del menú, la del mundo que está en pantalla (su camino o un nivel suyo; `pantalla` y `mundo` los da
// el bucle de js/principal.js con ppMundoEnPantalla). En el modo memoria no: allí hay que escuchar las notas del juego
function ppMusicaDeAqui(quiere, pantalla, mundo) {
  if (quiere !== 'menu' || (pantalla !== 'mapa' && pantalla !== 'sala') || !ppMusicaMundosActiva()) return quiere;
  return ppCancionDe(mundo) || quiere;
}
