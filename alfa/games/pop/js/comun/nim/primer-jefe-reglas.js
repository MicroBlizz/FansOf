// Fans of Pop · EL PRIMER JEFE ES EL TUTORIAL DEL DUELO, reglas (dominio puro; tarea 1046 del tablero). En el camino fácil el primer duelo es el jefe
// del mundo 1 (tramo): mientras no se haya ganado, se juega guiado. Aquí: cuándo es guiado, qué turno toca, qué jugada se enseña, si vale la
// soltada, qué dice Lola y por dónde va la manita. Sin SAVE, reloj, azar, DOM ni dibujo. Lo conecta js/comun/nim/primer-jefe.js.
'use strict';
const PP_PRIMER_JEFE_R = Object.freeze((() => {
  const TURNOS = 2;   // los turnos tuyos que van guiados
  const FRASES = Object.freeze([
    'Pierde quien toca la última. ¡Desliza por estas!',
    '¡Muy bien! Ahora desliza por estas.',
    '¡Ahora tú! Deja la última al rival.',
  ]);
  const AVISO = '¡Desliza por las marcadas!';
  // ¿es el nivel del tutorial? El jefe del mundo 1 en fácil, del camino
  const esElJefe = d => !!d && !!d.jefe && d.mundo === 0 && !d.dif && !d.practica && !d.evento && !d.esc && !!d.nim && d.nim.regla === 'tramo';
  // guiado: ese jefe mientras no tenga récord (`mejor`, SAVE.mejor: en fácil la clave es el número global del nivel)
  const esGuiado = (d, mejor) => esElJefe(d) && !((mejor || {})[d.g] !== undefined);
  // `turno`: el tuyo que se está jugando, desde 1
  const guiaEn = turno => turno >= 1 && turno <= TURNOS;
  const frase = turno => (turno >= 1 && turno <= FRASES.length ? FRASES[turno - 1] : null);
  const sin = (up, celdas) => { const u = Array.from(up); for (const i of celdas) u[i] = 0; return u; };
  // la jugada que se enseña: de las que ganan, la más larga (para aprender a deslizar); a igualdad, la primera del motor. null si no hay
  function jugada(motor, up) {
    let mejor = null;
    for (const j of motor.jugadas(up)) if ((!mejor || j.length > mejor.length) && !motor.gana(sin(up, j))) mejor = j;
    return mejor;
  }
  const mismas = (a, b) => a.length === b.length && a.every(i => b.includes(i));
  // ¿vale soltar `celdas`? En el primer intento, solo la enseñada; después, cualquiera
  const vale = (ensenada, celdas, primero) => !primero || !ensenada || mismas(ensenada, celdas);
  // la manita en bucle: de 0 (primera burbuja) a 1 (última), con una pausa en cada punta
  const CICLO = 1.8, ESPERA = 0.15, VIAJE = 0.65;
  const recorrido = t => Math.min(1, Math.max(0, ((t % CICLO) / CICLO - ESPERA) / VIAJE));
  // el punto de la manita entre los centros de las burbujas (en línea recta: de la primera a la última)
  function punto(centros, t) {
    const [x0, y0] = centros[0], [x1, y1] = centros[centros.length - 1], k = recorrido(t);
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  }
  return { TURNOS, FRASES, AVISO, esElJefe, esGuiado, guiaEn, frase, jugada, vale, recorrido, punto };
})());
if (typeof module !== 'undefined') module.exports = PP_PRIMER_JEFE_R;
