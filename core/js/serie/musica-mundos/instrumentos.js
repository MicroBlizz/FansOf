// Fans Of · INSTRUMENTOS hechos por código (ADR 299): cada uno es una lista de parciales [múltiplo de la nota, volumen, duración (s), onda]
// con su `ataque`, `desliza` (la nota empieza un poco fuera de tono y cae a la suya: el golpe del tambor, el pellizco del koto), `vib`
// (vaivén en Hz) y `filtro` (Hz, quita agudos). Solo ondas suaves, salvo el chip (cuadrada mezclada con triangular y muy filtrada, ADR 364). Los usa la melodía de una canción (`lead.inst` en musicStep,
// core/js/sistema/sonido.js) y cualquier juego que quiera tocar notas sueltas. Nacieron en el modo memoria de Fans of Pop (tarea #141)
// y en las canciones de sus mundos (tarea 429). No va en COMUN: lo carga el juego que lo usa, junto con el resto de musica-mundos/.
'use strict';
const INSTRUMENTOS = Object.freeze({
  // Jardín de Pop: la caja de música (la misma mezcla que ppCampana(f, 0, 0.13, 0.55) de Pop)
  cajita: Object.freeze({ nombre: 'Caja de música', ataque: 0.006, parciales: [[1, 1, 0.55, 'sine'], [2, 0.35, 0.31, 'sine'], [3, 0.08, 0.21, 'sine']] }),
  // Pastelería: xilófono, seco y brillante (el 4.º armónico de la madera)
  xilofono: Object.freeze({ nombre: 'Xilófono', ataque: 0.003, parciales: [[1, 1, 0.28, 'sine'], [3.93, 0.3, 0.09, 'sine'], [9.2, 0.06, 0.04, 'sine']] }),
  // Heladería: campanillas, con armónicos de campana (no enteros) que tintinean
  campanillas: Object.freeze({ nombre: 'Campanillas', ataque: 0.004, parciales: [[1, 0.8, 0.7, 'sine'], [2.76, 0.35, 0.4, 'sine'], [5.4, 0.12, 0.2, 'sine']] }),
  // Playa: tambor de acero, que empieza un pelín alto y cae a su nota
  tambor: Object.freeze({ nombre: 'Tambor de acero', ataque: 0.005, desliza: 1.03, parciales: [[1, 1, 0.45, 'triangle'], [2, 0.4, 0.3, 'sine'], [3, 0.18, 0.18, 'sine']] }),
  // Feria: organillo, sostenido y con vaivén
  organillo: Object.freeze({ nombre: 'Organillo', ataque: 0.02, vib: 5, parciales: [[1, 0.8, 0.36, 'sine'], [2, 0.45, 0.36, 'sine'], [3, 0.25, 0.34, 'sine'], [4, 0.12, 0.3, 'sine']] }),
  // Reino de las nubes: arpa, pulsada y larga
  arpa: Object.freeze({ nombre: 'Arpa', ataque: 0.004, filtro: 3200, parciales: [[1, 1, 0.8, 'triangle'], [2, 0.3, 0.45, 'sine']] }),
  // Bosque de hadas: flauta, de entrada suave y con un poco de vibrato
  flauta: Object.freeze({ nombre: 'Flauta', ataque: 0.05, vib: 6, parciales: [[1, 1, 0.42, 'sine'], [2, 0.12, 0.35, 'sine']] }),
  // Fondo del mar: marimba, de madera grave y redonda (una octava más abajo)
  marimba: Object.freeze({ nombre: 'Marimba', ataque: 0.004, parciales: [[0.5, 1, 0.42, 'sine'], [2, 0.2, 0.1, 'sine']] }),
  // Jardín de cerezos: koto, un pellizco de cuerda que sube un poquito al soltar
  koto: Object.freeze({ nombre: 'Koto', ataque: 0.003, desliza: 0.985, filtro: 2600, parciales: [[1, 1, 0.6, 'triangle'], [3, 0.2, 0.2, 'sine']] }),
  // Espacio: sintetizador suave, dos ondas un poco desafinadas
  sinte: Object.freeze({ nombre: 'Sintetizador', ataque: 0.015, filtro: 2200, parciales: [[1, 0.7, 0.45, 'triangle'], [1.006, 0.7, 0.45, 'triangle'], [2, 0.15, 0.3, 'sine']] }),
  // Prado, pizzicato de cuerda que revolotea
  pizzicato: Object.freeze({ nombre: 'Pizzicato', ataque: 0.003, filtro: 2400, parciales: [[1, 1, 0.2, 'triangle'], [2, 0.3, 0.12, 'sine']] }),
  // Colina de los Molinos: ocarina, redonda y con vaivén
  ocarina: Object.freeze({ nombre: 'Ocarina', ataque: 0.04, vib: 5, parciales: [[1, 1, 0.5, 'sine'], [2, 0.06, 0.3, 'sine']] }),
  // Lago de los Nenúfares: kalimba, como gotas de agua
  kalimba: Object.freeze({ nombre: 'Kalimba', ataque: 0.002, parciales: [[1, 1, 0.7, 'sine'], [2.99, 0.14, 0.15, 'sine']] }),
  // Huerto de las Fresas: banjo de granja, seco y saltarín
  banjo: Object.freeze({ nombre: 'Banjo', ataque: 0.002, desliza: 1.01, filtro: 2800, parciales: [[1, 1, 0.26, 'triangle'], [2, 0.45, 0.15, 'triangle'], [3, 0.15, 0.08, 'sine']] }),
  // Campo de Girasoles: guitarra de verano
  guitarra: Object.freeze({ nombre: 'Guitarra', ataque: 0.003, filtro: 2600, parciales: [[1, 1, 0.75, 'triangle'], [2, 0.3, 0.4, 'sine'], [3, 0.1, 0.2, 'sine']] }),
  // Colmena Dorada: clarinete que zumba (solo armónicos impares, como el de verdad)
  clarinete: Object.freeze({ nombre: 'Clarinete', ataque: 0.03, vib: 6, filtro: 2600, parciales: [[1, 1, 0.32, 'sine'], [3, 0.3, 0.28, 'sine'], [5, 0.1, 0.2, 'sine']] }),
  // Puente de Piedra: laúd de cuento antiguo
  laud: Object.freeze({ nombre: 'Laúd', ataque: 0.003, desliza: 1.006, filtro: 2200, parciales: [[1, 1, 0.55, 'triangle'], [2, 0.4, 0.3, 'triangle'], [3, 0.12, 0.15, 'sine']] }),
  // Mirador de los Globos: celesta, campanitas que flotan
  celesta: Object.freeze({ nombre: 'Celesta', ataque: 0.003, parciales: [[1, 1, 0.65, 'sine'], [4, 0.15, 0.18, 'sine']] }),
  // Campo de Lavanda: acordeón de pueblo francés (dos lengüetas un pelín desafinadas)
  acordeon: Object.freeze({ nombre: 'Acordeón', ataque: 0.03, vib: 5.5, filtro: 2400, parciales: [[1, 0.7, 0.42, 'triangle'], [1.004, 0.55, 0.42, 'triangle'], [2, 0.25, 0.36, 'sine']] }),
  // Mundo Píxel de Pop (región 3, tarea 620; ADR 364): chip suave, una cuadrada de videojuego antiguo redondeada con una triangular y filtrada
  chip: Object.freeze({ nombre: 'Chip suave', ataque: 0.006, filtro: 2200, parciales: [[1, 0.5, 0.26, 'square'], [1, 0.5, 0.3, 'triangle']] }),
  // Espacio Profundo de Pop (región 4, tarea 750; ADR 379): cristal de estrellas, campanitas largas con dos ondas un pelín desafinadas que brillan
  cristal: Object.freeze({ nombre: 'Cristal de estrellas', ataque: 0.01, filtro: 3000, parciales: [[1, 0.7, 0.9, 'sine'], [1.004, 0.55, 0.9, 'sine'], [2.01, 0.18, 0.5, 'sine'], [4.02, 0.05, 0.25, 'sine']] }),
});
