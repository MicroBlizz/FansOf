// Fans of Pop · MODO RELAX, las reglas (tarea 964): los paisajes que se pueden elegir, el tamaño de cada tablero y lo que revienta un
// toque y los tableros de cada día. Sin corazones, toques, estrellas ni premios: al vaciar un tablero cae otro más grande; hay unos gratis al día
// y cada anuncio voluntario da más (tarea 970). Dominio puro; lo conecta js/modos/relax/relax.js.
'use strict';
const PP_RELAX_R = (() => {
  // `fondo`: el dibujo de un mundo; `noche`: su versión de noche; `cancion`: la tranquila que ya tiene el juego (core, musica-mundos)
  const PAISAJES = Object.freeze([
    Object.freeze({ id: 'lago', nombre: 'Lago de noche', fondo: 'fondo-lago', noche: true, cancion: 'mundo-lago' }),
    Object.freeze({ id: 'playa', nombre: 'Playa de noche', fondo: 'fondo-playa', noche: true, cancion: 'mundo-mar' }),
    Object.freeze({ id: 'bosque', nombre: 'Bosque de día', fondo: 'fondo-bosque', noche: false, cancion: 'mundo-bosque' }),
  ]);
  const LADOS = Object.freeze([3, 4, 4, 5, 5, 6, 6, 7]);   // del 8.º tablero del día en adelante, 7x7: con más habría que hacer zoom
  const GRATIS = 10, POR_ANUNCIO = 5;
  const entero = v => (Number.isInteger(v) && v > 0 ? v : 0);
  // el paisaje guardado o, si no existe, el primero
  const paisaje = id => PAISAJES.find(p => p.id === id) || PAISAJES[0];
  // el lado del tablero número `n` del día (desde 0)
  const lado = n => LADOS[Math.min(n, LADOS.length - 1)];
  // lo guardado, puesto en el día `hoy`: otro día empieza de cero (conserva el paisaje)
  const delDia = (s, hoy) => (s.dia === hoy ? { paisaje: s.paisaje, dia: hoy, hechos: entero(s.hechos), extra: entero(s.extra) } : { paisaje: s.paisaje, dia: hoy, hechos: 0, extra: 0 });
  const quedan = d => Math.max(0, GRATIS + d.extra - d.hechos);
  const conTablero = d => ({ ...d, hechos: d.hechos + 1 });
  const conAnuncio = d => ({ ...d, extra: d.extra + POR_ANUNCIO });
  // las burbujas que revienta tocar: las de `afectadas` que sigan levantadas
  const revienta = (up, afectadas) => afectadas.filter(i => up[i] > 0);
  const vacio = up => Array.from(up).every(v => !v);
  return Object.freeze({ PAISAJES, GRATIS, POR_ANUNCIO, paisaje, lado, delDia, quedan, conTablero, conAnuncio, revienta, vacio });
})();
if (typeof module !== 'undefined') module.exports = PP_RELAX_R;
