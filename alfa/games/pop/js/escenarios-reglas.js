// Fans of Pop · ESCENARIOS, las reglas (dominio puro, tareas 404 y 400, ADR 247): qué escenarios juegan solas las pruebas (rendimiento,
// smoke y comparador), en qué modos, cuándo se da por acabado cada uno y en qué ronda falla la memoria. Sin reloj, azar, DOM ni partida:
// el adaptador lee la pantalla y le pasa una `vista` plana.
'use strict';
const PP_ESCENARIOS_R = (() => {
  // los equipos que se ponen en un escenario (modo Niveles, todos a 5 estrellas): el «explosivo» junta a los que más pops hacen solos
  // (Lluvia: astro, ceo y algodón; Saltito: bunny; Buen comienzo: ardilla), para medir el nivel con muchas explosiones y combos
  const EQUIPOS = Object.freeze({ explosivo: Object.freeze(['astro', 'ceo', 'algodon', 'bunny', 'ardilla']) });
  // qué se juega: tres tableros de nivel (por lado), el de lado 5 con el equipo explosivo, las dos pantallas del final (la victoria dos veces:
  // ya abierta y al abrirse), el duelo y la memoria
  const ESCENARIOS = Object.freeze([
    Object.freeze({ id: 'lado4', tipo: 'nivel', lado: 4 }),
    Object.freeze({ id: 'lado5', tipo: 'nivel', lado: 5 }),
    Object.freeze({ id: 'lado6', tipo: 'nivel', lado: 6 }),
    Object.freeze({ id: 'equipo', tipo: 'nivel', lado: 5, equipo: 'explosivo' }),
    Object.freeze({ id: 'victoria', tipo: 'victoria', lado: 5 }),
    Object.freeze({ id: 'derrota', tipo: 'derrota', lado: 5 }),
    Object.freeze({ id: 'duelo', tipo: 'duelo', lado: 0 }),
    Object.freeze({ id: 'memoria', tipo: 'memoria', lado: 0 }),
    Object.freeze({ id: 'entrada', tipo: 'entrada', lado: 5 }),   // como la victoria, pero se mide justo cuando se abre su ventana (tarea 458); la última, para no cambiar lo que juegan las demás en el comparador
  ]);
  // 'sigue': nunca acaba (la prueba de rendimiento mide sin parar); 'final': se juega hasta la pantalla de fin (smoke y comparador)
  const MODOS = Object.freeze({ sigue: 'sigue', final: 'final' });
  // la memoria que se juega: mundo y dificultad fijos y la ronda en que falla a propósito en modo 'final' (en 'sigue' no falla)
  const MEMORIA = Object.freeze({ mundo: 0, dif: 'facil', fallaEn: 3 });
  const fallaEn = modo => (modo === MODOS.final ? MEMORIA.fallaEn : null);
  // cuándo ha llegado un escenario a su fin, según lo que se ve (`vista`): { panelVictoria, modalAbierto, dueloFin (null | 'gana' | 'pierde'),
  // memoriaFase }. Solo en modo 'final'; en 'sigue' nunca (el que mueve la prueba reentra o reinicia).
  // · nivel y victoria: el panel de victoria. Un nivel que se gana lo abre; el bot lo juega resolviendo.
  // · derrota: la ventana de derrota abierta.
  // · duelo: ppDueloFin deja `fin` y abre la ventana del resultado: las dos cosas.
  // · memoria: con `limpio` no sale la ventana de seguir sino la del resultado (ppMemResultado): fase 'fin' y ventana abierta.
  const FINES = Object.freeze({
    nivel: v => v.panelVictoria,
    victoria: v => v.panelVictoria,
    entrada: v => v.panelVictoria,
    derrota: v => v.modalAbierto,
    duelo: v => v.dueloFin != null && v.modalAbierto,
    memoria: v => v.memoriaFase === 'fin' && v.modalAbierto,
  });
  const acabado = (tipo, modo, vista) => modo === MODOS.final && !!FINES[tipo] && !!FINES[tipo](vista);
  // ms entre toques del bot en cada tipo: el nivel y el duelo, tranquilos; victoria y derrota, deprisa para llegar al final; la memoria
  // toca algo más rápido que lo que dura una luz (0,34 a 0,62 s, PP_CFG.memoria) para que el reloj de la melodía no se pare esperando
  // la entrada toca cada 40 ms para ver la ventana de victoria casi en cuanto sale (su parón está en los primeros fotogramas)
  const RITMO = Object.freeze({ nivel: 400, victoria: 120, entrada: 40, derrota: 100, duelo: 400, memoria: 300 });
  const ritmo = tipo => RITMO[tipo] || RITMO.nivel;
  const de = id => ESCENARIOS.find(e => e.id === id) || null;
  return Object.freeze({ ESCENARIOS, EQUIPOS, MODOS, MEMORIA, fallaEn, RITMO, ritmo, acabado, de });
})();
if (typeof module !== 'undefined') module.exports = PP_ESCENARIOS_R;
