// Fans of Pop · PRUEBA DE RENDIMIENTO, los fotogramas lentos (dominio puro, tarea 456 del tablero, ADR 246): de lo que apuntó js/pruebas/banco-traza.js
// en cada fotograma de un paso, elige los tirones (de LENTO_MS a PAUSA_MS) más largos y los deja cortos para el servidor: cuánto duró, cuándo,
// qué parte del dibujo tardó más, qué scripts y cuánto render dice el navegador (Long Animation Frames), si se liberó memoria de golpe, qué
// efectos había y cuáles salieron justo entonces, y una pista de la causa. Sin reloj, azar, DOM ni partida.
'use strict';
const PP_BANCO_LENTOS = (() => {
  const LENTO_MS = 100;        // desde aquí un fotograma es un tirón (a 60 fps son 6 fotogramas perdidos de golpe)
  const PAUSA_MS = 1000;       // lo mismo que PP_BANCO_REGLAS.PAUSA_MS: más largo no es un tirón, es que el navegador dejó de pintar
  const MAX = 2;               // tirones apuntados por paso (los más largos): con 55 pasos, la tanda sigue cabiendo en el servidor
  const MEMORIA_MB = 1;        // una bajada de la memoria de JS de al menos esto en el tirón: indicio de que el recolector (GC) liberó de golpe
  const MITAD = 0.5;           // una causa explica el tirón si se lleva al menos esta parte de su duración
  const r1 = x => Math.round(x * 10) / 10;
  const suma = lista => lista.reduce((s, x) => s + x, 0);

  // ¿es un tirón? (los de más de PAUSA_MS son pausas y van aparte en el resumen)
  const esTiron = ms => ms >= LENTO_MS && ms <= PAUSA_MS;
  // lo que hay de más en `ahora` frente a `antes`: los efectos que salieron en ese fotograma (solo los que suben)
  function nuevas(antes, ahora) {
    const r = {};
    for (const k of Object.keys(ahora || {})) { const d = ahora[k] - ((antes && antes[k]) || 0); if (d > 0) r[k] = d; }
    return r;
  }
  const sinCeros = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v > 0));
  // las partes del dibujo de más a menos ms, solo las que llegan a 1 ms y como mucho 3
  const partes = p => Object.entries(p || {}).filter(([, ms]) => ms >= 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([parte, ms]) => ({ parte, ms: r1(ms) }));
  // de dónde viene un script del navegador: archivo (sin carpetas ni ?v=) y función, y qué lo lanzó (un fotograma, un temporizador, un toque…)
  const nombreArchivo = url => String(url || '').split('?')[0].split('/').pop() || '?';
  const script = s => ({ de: nombreArchivo(s.archivo) + (s.funcion ? ':' + s.funcion : ''), por: String(s.lanza || '').slice(0, 40), ms: r1(s.ms) });
  // lo que dice el navegador de los fotogramas largos que caen dentro del tirón: ms de scripts, de render (estilos, maquetación y pintado) y los 3 scripts más largos
  function navegador(largos) {
    if (!largos || !largos.length) return null;
    const scripts = largos.flatMap(l => l.scripts || []).sort((a, b) => b.ms - a.ms);
    return { js: r1(suma(scripts.map(s => s.ms))), render: r1(suma(largos.map(l => l.render || 0))), scripts: scripts.slice(0, 3).map(script) };
  }
  // la pista: qué se lleva al menos la mitad del tirón; si nada, «memoria» con indicio de GC y, si no, «fuera» (fuera del JS que se ve: GPU, el sistema)
  function pista(ms, dibujo, nav, liberaMb) {
    const tope = ms * MITAD;
    if (dibujo.length && dibujo[0].ms >= tope) return 'dibujo:' + dibujo[0].parte;
    if (nav && nav.js >= tope) return 'script';
    if (nav && nav.render >= tope) return 'render';
    if (liberaMb >= MEMORIA_MB) return 'memoria';
    return nav ? 'fuera' : 'sin-datos';
  }
  // un tirón apuntado, corto: { ms, en (ms desde que empezó a medir), pista, dibujo, nav, libera (MB), fx, nuevas }
  function anota(f) {
    const dibujo = partes(f.partes), nav = navegador(f.largos);
    const libera = typeof f.memoriaAntes === 'number' && typeof f.memoriaDespues === 'number' ? r1(Math.max(0, f.memoriaAntes - f.memoriaDespues)) : null;
    return { ms: r1(f.ms), en: Math.round(f.en), pista: pista(f.ms, dibujo, nav, libera || 0), dibujo, nav, libera, fx: sinCeros(f.fx), nuevas: nuevas(f.fxAntes, f.fx) };
  }
  // de todos los fotogramas apuntados de un paso: cuántos tirones hubo y los MAX más largos, anotados y en el orden en que pasaron
  function elige(fotogramas, max = MAX) {
    const tirones = (fotogramas || []).filter(f => f && esTiron(f.ms));
    const largos = [...tirones].sort((a, b) => b.ms - a.ms).slice(0, max).sort((a, b) => a.en - b.en);
    return { tirones: tirones.length, lentos: largos.map(anota) };
  }
  return Object.freeze({ LENTO_MS, PAUSA_MS, MAX, MEMORIA_MB, esTiron, nuevas, anota, elige });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_LENTOS;
