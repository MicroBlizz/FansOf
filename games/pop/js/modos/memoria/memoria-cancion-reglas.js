// Fans of Pop · MEMORIA, LA CANCIÓN DE CADA MUNDO (tarea de Daniel, 16-12-2026): cada pop que aciertas en tu turno toca la siguiente nota de una
// canción de dominio público, con el instrumento del mundo; la canción sigue de ronda en ronda y vuelve a empezar al acabar. Lo que se enseña
// (la melodía al azar, con la nota de cada burbuja) no cambia: solo suena distinto lo que aciertas. Dominio puro: notas MIDI y cuentas, sin reloj,
// azar, SAVE ni sonido. Lo usa js/modos/memoria/memoria.js (ppMemToque). Autores y fechas: docs/guia/juegos/pop/memoria.md.
'use strict';
const PP_CANCION_R = (() => {
  // el orden de la lista es el de los mundos: Sakura cae en el 1 y en el 8, el del koto; las demás rotan
  const CANCIONES = Object.freeze([
    Object.freeze({ id: 'jingle', nombre: 'Jingle Bells', notas: [76, 76, 76, 76, 76, 76, 76, 79, 72, 74, 76, 77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 79] }),
    Object.freeze({ id: 'sakura', nombre: 'Sakura', notas: [69, 69, 71, 69, 69, 71, 69, 71, 72, 71, 69, 71, 69, 65, 64] }),
    Object.freeze({ id: 'oda', nombre: 'Oda a la Alegría', notas: [76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 76, 74, 74] }),
    Object.freeze({ id: 'estrellita', nombre: 'Estrellita', notas: [72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72] }),
    Object.freeze({ id: 'fray', nombre: 'Fray Santiago', notas: [72, 74, 76, 72, 72, 74, 76, 72, 76, 77, 79, 76, 77, 79] }),
    Object.freeze({ id: 'elisa', nombre: 'Para Elisa', notas: [76, 75, 76, 75, 76, 71, 74, 72, 69] }),
    Object.freeze({ id: 'noche', nombre: 'Noche de Paz', notas: [79, 81, 79, 76, 79, 81, 79, 76, 86, 86, 83, 84, 84, 79, 81, 81, 84, 83, 81, 79, 81, 79, 76] }),
  ]);
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  // la canción del mundo m: rotan por orden
  const deMundo = m => CANCIONES[entero(m) % CANCIONES.length];
  // la frecuencia (Hz) de la nota número `paso` (cuenta desde 0; al acabar la canción vuelve a empezar)
  const nota = (cancion, paso) => 440 * 2 ** ((cancion.notas[entero(paso) % cancion.notas.length] - 69) / 12);
  return Object.freeze({ CANCIONES, deMundo, nota });
})();
