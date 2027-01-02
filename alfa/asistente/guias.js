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
    { donde: ['#pn-busca', 'nav a[href$="juegos/"]'], texto: 'Escribe aquí el nombre de un juego o una etiqueta.' },
    { donde: ['#pn-etiquetas', 'nav a[href$="juegos/"]'], texto: 'O toca una etiqueta, como Pixel art o Cartas.' },
    { donde: ['#pn-ordenar', 'nav a[href$="juegos/"]'], texto: 'Aquí los ordenas: los nuevos, por nombre, los más votados o tus favoritos.' },
  ] },
  { id: 'votar', titulo: 'Votar', pasos: [
    { donde: ['nav.pn-barra a[data-pn="votar"]', '#catalogo', 'nav a[href$="juegos/"]'], texto: 'Lo que votáis decide en qué juegos nos centramos.' },
    { donde: ['#pn-rejilla [data-accion="votar"]', '#catalogo', 'nav a[href$="juegos/"]'], texto: 'Vota SÍ o NO en cada juego. Para votar hace falta cuenta.' },
  ] },
  { id: 'guardar', titulo: 'Guardar un juego', pasos: [
    { donde: ['#pn-rejilla .pn-marca', '#catalogo', 'nav a[href$="juegos/"]'], texto: 'Toca el marcapáginas de un juego para guardarlo. Sin cuenta se guarda en este navegador.' },
  ] },
  { id: 'novedades', titulo: 'Ver las novedades', pasos: [
    { donde: ['nav.pn-barra a[data-pn="novedades"]', 'nav a[href*="novedades"]'], texto: 'Aquí ves lo último que hemos cambiado en cada juego.' },
  ] },
  { id: 'lore', titulo: 'La historia', pasos: [
    { donde: ['nav.pn-barra [data-pn="mas"]', 'nav.menu a[href$="lore/"]'], texto: 'Aquí te cuento quién es quién y por qué Microblizz nos quiere cerrar.' },
  ] },
  { id: 'idioma', titulo: 'Cambiar el idioma', pasos: [
    { donde: ['nav.menu .idiomas', 'nav.pn-barra [data-pn="mas"]'], texto: 'Aquí cambias el idioma. Auto usa el de tu dispositivo.' },
  ] },
];
if (typeof module !== 'undefined') module.exports = ASISTENTE_GUIAS;
