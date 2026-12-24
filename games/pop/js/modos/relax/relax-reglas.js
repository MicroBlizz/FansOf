// Fans of Pop · MODO RELAX, las reglas (tarea 964): los paisajes que se pueden elegir, el tamaño de cada tablero y lo que revienta un
// toque. Sin corazones, toques, estrellas ni premios: al vaciar un tablero cae otro. Dominio puro; lo conecta js/modos/relax/relax.js.
'use strict';
const PP_RELAX_R = (() => {
  // `fondo`: el dibujo de un mundo; `noche`: su versión de noche; `cancion`: la tranquila que ya tiene el juego (core, musica-mundos)
  const PAISAJES = Object.freeze([
    Object.freeze({ id: 'lago', nombre: 'Lago de noche', fondo: 'fondo-lago', noche: true, cancion: 'mundo-lago' }),
    Object.freeze({ id: 'playa', nombre: 'Playa de noche', fondo: 'fondo-playa', noche: true, cancion: 'mundo-mar' }),
    Object.freeze({ id: 'bosque', nombre: 'Bosque de día', fondo: 'fondo-bosque', noche: false, cancion: 'mundo-bosque' }),
  ]);
  const LADOS = Object.freeze([4, 5, 4, 3, 5]);
  // el paisaje guardado o, si no existe, el primero
  const paisaje = id => PAISAJES.find(p => p.id === id) || PAISAJES[0];
  // el lado del tablero número `n` (desde 0)
  const lado = n => LADOS[n % LADOS.length];
  // las burbujas que revienta tocar: las de `afectadas` que sigan levantadas
  const revienta = (up, afectadas) => afectadas.filter(i => up[i] > 0);
  const vacio = up => Array.from(up).every(v => !v);
  return Object.freeze({ PAISAJES, paisaje, lado, revienta, vacio });
})();
if (typeof module !== 'undefined') module.exports = PP_RELAX_R;
