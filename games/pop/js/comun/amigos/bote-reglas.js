// Fans of Pop · EL BOTE DE CORAZONES DE AMIGOS (dominio; tarea 756, ADR 377, opción A de Pepins): los corazones que te mandan tus amigos no
// tienen que caber en tus 5: van a un bote aparte de hasta 20 que se guarda en la partida. Mientras te queden corazones propios juegas con
// ellos (y su reloj de +1 cada 30 min sigue igual); cuando se te acaban, cada nivel perdido gasta uno del bote.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Lo que entra mal (no número, negativo, decimales) se lee como 0 o se recorta.
'use strict';
const PP_BOTE = Object.freeze((() => {
  const MAX = 20;
  const entero = n => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
  // lo que hay en el bote, siempre entre 0 y MAX
  const limpio = n => Math.min(MAX, entero(n));
  // cuántos caben aún
  const caben = bote => MAX - limpio(bote);
  // mete n corazones; los que no caben se quedan fuera. { bote, entran }
  function mete(bote, n) {
    const b = limpio(bote), entran = Math.min(entero(n), MAX - b);
    return Object.freeze({ bote: b + entran, entran });
  }
  // ¿se puede jugar un nivel? Con infinitos, con algún corazón propio o con algo en el bote
  const hayCorazon = (vidas, bote, infinitas) => infinitas === true || entero(vidas) > 0 || limpio(bote) > 0;
  // perder un corazón: primero de los propios; sin propios, del bote; sin nada, nada. { vidas, bote, de: 'propios' | 'bote' | null }
  function pierde(vidas, bote) {
    const v = entero(vidas), b = limpio(bote);
    if (v > 0) return Object.freeze({ vidas: v - 1, bote: b, de: 'propios' });
    if (b > 0) return Object.freeze({ vidas: 0, bote: b - 1, de: 'bote' });
    return Object.freeze({ vidas: 0, bote: 0, de: null });
  }
  return { MAX, limpio, caben, mete, hayCorazon, pierde };
})());
if (typeof module !== 'undefined') module.exports = PP_BOTE;
