// Fans of Pop · LA CANCIÓN DE CADA MUNDO (tarea 429, ADR 299): en el camino de un mundo y en sus niveles suena la suya en vez de la del menú.
// Las canciones están en core (core/js/serie/musica-mundos/, 'mundo-<clave>' en TRACKS); la clave es el fondo del mundo sin «fondo-»
// (así no depende del orden de los mundos). Para todos desde el 05-12-2026 (Pepins, tarea 624).
'use strict';
// el nombre de la canción de un fondo ('fondo-nieve' → 'mundo-nieve'), o null si no tiene
function ppCancionDeFondo(fondo) {
  const nombre = fondo ? 'mundo-' + fondo.replace(/^fondo-/, '') : null;
  return nombre && TRACKS[nombre] ? nombre : null;
}
// el nombre de la canción del mundo m (índice de PP_MUNDOS), o null si no tiene
function ppCancionDe(m) {
  const w = m == null ? null : PP_MUNDOS[m];
  return ppCancionDeFondo(w && w.fondo);
}
// lo que debe sonar: donde iba la del menú, la del mundo que está en pantalla (su camino o un nivel suyo; `pantalla` y `mundo` los da
// el bucle de js/principal.js con ppMundoEnPantalla). En el modo memoria no: allí hay que escuchar las notas del juego
// `fondo`: el de un nivel de mundo evento, que trae su canción aunque preste el índice de otro mundo (el Mundo de Nieve, tarea 857)
function ppMusicaDeAqui(quiere, pantalla, mundo, fondo = null) {
  const suya = pantalla === 'mapa' || pantalla === 'sala' || (pantalla === 'crea' && !!fondo);   // en «Crea tu nivel», solo la que se haya elegido
  if (quiere !== 'menu' || !suya) return quiere;
  return ppCancionDeFondo(fondo) || ppCancionDe(mundo) || quiere;
}
