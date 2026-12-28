// Fans of Pop · BOLA DE NIEVE del Muñeco de Nieve (dominio, tarea 1024; Pepins, 27-12-2026): qué burbujas revienta, lo que canta y los
// momentos de su animación. Funciones puras: sin SAVE, reloj, azar ni dibujo (lo suena bola-nieve-canto.js y lo pinta bola-nieve.js).
'use strict';
const PP_BOLA_REGLAS = (() => {
  const f = o => Object.freeze(o);
  // las `k` burbujas de `sol` (las levantadas) más juntas (`centro(i)` da su [x, y])
  function bloque(sol, k, centro) {
    if (sol.length <= k) return sol.slice(0, k);
    let mejor = null, menos = Infinity;
    for (const a of sol) {
      const [ax, ay] = centro(a);
      const cerca = sol.map(i => { const [x, y] = centro(i); return { i, d: Math.hypot(x - ax, y - ay) }; }).sort((p, q) => p.d - q.d).slice(0, k);
      const suma = cerca.reduce((s, p) => s + p.d, 0);
      if (suma < menos - 0.001) { menos = suma; mejor = cerca.map(p => p.i); }
    }
    return mejor;
  }
  // el motivo de «Shchedryk» (Leontóvich, 1916; el de «Carol of the Bells», sin la letra ni el arreglo de 1936, que tienen derechos),
  // pasado a MAYOR y más deprisa para que suene alegre (Pepins, 27-12-2026: en menor sonaba «un poco siniestra»): si, la, si, sol en 3/4.
  // Cada nota: [Hz, en qué tiempo entra, cuántos tiempos dura, vocal]. Canta «la, la»
  const SI = 493.88, LA = 440, SOL = 392, PULSO = 60 / 190, COMPASES = 6;
  const OSTINATO = f([f([SI, 0, 1, 'a']), f([LA, 1, 0.5, 'a']), f([SI, 1.5, 0.5, 'a']), f([SOL, 2, 1, 'a'])]);
  // la segunda voz, desde el tercer compás (sol, fa sostenido, mi, re), y el bajo saltarín de cada compás: abajo en el 1, acorde en el 2 y el 3
  const BAJA = f([392, 369.99, 329.63, 293.66]);
  const BAJOS = f([196, 146.83, 196, 146.83, 130.81, 146.83]);
  const ACORDES = f([f([493.88, 587.33]), f([440, 587.33]), f([493.88, 587.33]), f([440, 587.33]), f([523.25, 659.25]), f([440, 587.33])]);
  const ENTRA = 0.25;   // segundos antes de la primera nota
  const enTiempo = t => ENTRA + t * PULSO;
  const notas = f(Array.from({ length: COMPASES }, (_, c) => OSTINATO.map(([hz, t, d, vocal]) => f({ hz, t: enTiempo(c * 3 + t), dur: d * PULSO, vocal }))).flat());
  const coro = f(BAJA.map((hz, c) => f({ hz, t: enTiempo((c + 2) * 3), dur: 3 * PULSO, vocal: 'o' })));
  const FIN_CANTO = enTiempo(COMPASES * 3);
  // una bola de nieve pequeña en cada tiempo de la canción: sale del muñeco, por un lado y por otro, y se estampa en un sitio del tablero
  // (x, y de 0 a 1). Solo adorno: no revienta nada
  const VUELA = 0.34;
  const bolitas = f(Array.from({ length: COMPASES * 3 }, (_, k) => f({ t: enTiempo(k), lado: k % 2 ? 1 : -1,
    x: k % 2 ? 0.55 + 0.4 * ((k * 0.618) % 1) : 0.05 + 0.4 * ((k * 0.618) % 1), y: 0.15 + 0.75 * ((k * 0.414) % 1) })));
  // la animación (segundos): sube a escena, hace la bola, la lanza, cae (revienta), y al acabar de cantar vuelve a su hueco
  const T = f({ sube: 0.45, lanza: 1.25, llega: 1.7, vuelve: FIN_CANTO, fin: FIN_CANTO + 0.45 });
  // de 0 a 1 entre a y b
  const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  // el golpe de la nota que suena a los t segundos: 1 al entrar y baja (para el bote del muñeco y el vaivén de las campanas)
  function pulso(t) {
    let n = null, k = -1;
    for (let j = 0; j < notas.length && notas[j].t <= t; j++) { n = notas[j]; k = j; }
    return n ? f({ fuerza: Math.max(0, 1 - (t - n.t) / 0.25), lado: k % 2 ? 1 : -1 }) : f({ fuerza: 0, lado: 1 });
  }
  return f({ bloque, notas, coro, bolitas, VUELA, BAJOS, ACORDES, ENTRA, PULSO, FIN_CANTO, T, tramo, pulso });
})();
