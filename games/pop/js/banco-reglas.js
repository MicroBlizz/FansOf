// Fans of Pop · PRUEBA DE RENDIMIENTO, las reglas (dominio puro, tarea 404): qué escenarios juega sola la prueba, qué variantes mide
// en cada uno (todo, con ahorro y quitando una parte del dibujo cada vez), el plan de pasos, el resumen de fps de un paso y cómo se leen
// dos tandas: qué parte cuesta más en cada escenario y qué ha empeorado de una tanda a otra. Un escenario ruidoso (el duelo) repite
// sus variantes y se queda con la mediana; los fotogramas de más de 1 s son pausas (pantalla apagada, cambio de app) y se cuentan aparte. Sin reloj, azar, DOM ni partida:
// lo mueve js/banco-juego.js y lo usa también el guion de Chrome (herramientas/pruebas/pop/banco.mjs).
'use strict';
const PP_BANCO_REGLAS = (() => {
  // las partes del medidor (js/medidor-partes.js) que tiene sentido quitar en cada tipo de escenario. La victoria ya no mide «sin desenfoque»:
  // su panel no lleva backdrop-filter desde la tarea 450 (css/victoria.css)
  const PARTES = Object.freeze({
    nivel: Object.freeze(['fondo', 'bandeja', 'burbujas', 'marcador', 'efectos']),
    victoria: Object.freeze(['fondo', 'efectos']),
    derrota: Object.freeze(['fondo']),
    duelo: Object.freeze(['fondo', 'marcador', 'efectos']),
    memoria: Object.freeze(['fondo', 'marcador', 'efectos']),
  });
  // los equipos que se ponen en un escenario (modo Niveles, todos a 5 estrellas): el «explosivo» junta a los que más pops hacen solos
  // (Lluvia: astro, ceo y algodón; Saltito: bunny; Buen comienzo: ardilla), para medir el nivel con muchas explosiones y combos
  const EQUIPOS = Object.freeze({ explosivo: Object.freeze(['astro', 'ceo', 'algodon', 'bunny', 'ardilla']) });
  // qué se juega: tres tableros de nivel (por lado), el de lado 5 con el equipo explosivo, las dos pantallas del final, el duelo y la memoria. `toca`: el bot va tocando mientras se mide; `mide`: ms de medida si no son los de TIEMPOS; `tope`: tras `mide`, el bot para y se sigue midiendo hasta que la escena se queda quieta, como mucho hasta `tope` ms; `repite`: cuántas vueltas se mide cada variante (por defecto 1), alternando variantes en cada vuelta
  const ESCENARIOS = Object.freeze([
    Object.freeze({ id: 'lado4', tipo: 'nivel', lado: 4, toca: true }),
    Object.freeze({ id: 'lado5', tipo: 'nivel', lado: 5, toca: true }),
    Object.freeze({ id: 'lado6', tipo: 'nivel', lado: 6, toca: true }),
    Object.freeze({ id: 'equipo', tipo: 'nivel', lado: 5, toca: true, equipo: 'explosivo', mide: 8000, tope: 20000 }),   // los ataques de los compañeros llegan tarde y duran: se sigue midiendo hasta que acaban
    Object.freeze({ id: 'victoria', tipo: 'victoria', lado: 5, toca: false }),
    Object.freeze({ id: 'derrota', tipo: 'derrota', lado: 5, toca: false }),
    Object.freeze({ id: 'duelo', tipo: 'duelo', lado: 0, toca: true, mide: 8000, repite: 3 }),   // por turnos: en 3 s unas variantes caían en el turno del rival y otras no (tarea 453)
    Object.freeze({ id: 'memoria', tipo: 'memoria', lado: 0, toca: false }),
  ]);
  const TIEMPOS = Object.freeze({ calienta: 800, mide: 3000 });   // ms de cada paso: se deja asentar y luego se mide
  const UMBRAL = Object.freeze({ fps: 50, p1: 30, peor: 0.1 });   // «va bien» desde 50 fps de media y 30 en el 1 % peor; «empeora» si baja más de un 10 %
  const PAUSA_MS = 1000;   // un fotograma más largo no es un tirón: el navegador ha dejado de pintar (pantalla apagada, otra app)

  // las variantes de un escenario: todo pintado, con ahorro, y sin cada una de sus partes (la corta, solo todo y ahorro)
  function variantes(esc, corta = false) {
    const base = [{ id: 'todo', quita: [], ahorro: false }, { id: 'ahorro', quita: [], ahorro: true }];
    return corta ? base : base.concat(PARTES[esc.tipo].map(p => ({ id: 'sin-' + p, quita: [p], ahorro: false })));
  }
  const paso = (esc, v, vuelta) => ({ escenario: esc.id, tipo: esc.tipo, lado: esc.lado, toca: esc.toca, equipo: esc.equipo || null, variante: v.id, quita: v.quita, ahorro: v.ahorro, calienta: TIEMPOS.calienta, mide: esc.mide || TIEMPOS.mide, tope: esc.tope || null, vuelta });
  // el plan: un paso por escenario, vuelta y variante, en orden; las vueltas alternan las variantes (todo, ahorro…, todo, ahorro…) para que
  // lo que cambie con el rato (el móvil que se calienta) les toque a todas por igual
  function plan({ corta = false, solo = null } = {}) {
    const pasos = [];
    for (const esc of ESCENARIOS) {
      if (solo && !solo.includes(esc.id)) continue;
      for (let vuelta = 1; vuelta <= (esc.repite || 1); vuelta++) for (const v of variantes(esc, corta)) pasos.push(paso(esc, v, vuelta));
    }
    return pasos;
  }
  const duracion = pasos => pasos.reduce((s, p) => s + p.calienta + p.mide, 0);
  const r1 = x => Math.round(x * 10) / 10;
  // el resumen de un paso, de los ms de cada fotograma medido: fps medio, fps del 1 % peor, el peor fotograma y cuántas pausas (fotogramas de
  // más de PAUSA_MS, que no cuentan en lo demás). Sin fotogramas que contar, null
  function resumen(ms) {
    const validos = ms.filter(x => x > 0 && isFinite(x)), cuentan = validos.filter(x => x <= PAUSA_MS);
    if (!cuentan.length) return null;
    const orden = [...cuentan].sort((a, b) => a - b), suma = cuentan.reduce((s, x) => s + x, 0);
    const p99 = orden[Math.min(orden.length - 1, Math.floor(orden.length * 0.99))];
    return { fps: r1(cuentan.length * 1000 / suma), p1: r1(1000 / p99), peor: r1(1000 / orden[orden.length - 1]), fotogramas: cuentan.length, pausas: validos.length - cuentan.length };
  }
  const vale = m => !!(m && m.fps);
  // una variante medida en varias vueltas: la vuelta de fps mediano (con número par, la más baja de las dos del medio) y el fps de cada vuelta
  function mediana(buenas) {
    const orden = [...buenas].sort((a, b) => a.fps - b.fps);
    return Object.assign({}, orden[Math.floor((orden.length - 1) / 2)], { vueltas: buenas.map(m => m.fps) });
  }
  // lo que queda de una variante: su medida, la mediana de sus vueltas o, si ninguna se pudo medir, el primer fallo con su motivo
  function junta(medidas) {
    const buenas = medidas.filter(vale);
    if (!buenas.length) return { fallo: (medidas.find(m => m && m.fallo) || { fallo: 'sin-medida' }).fallo };
    return medidas.length > 1 ? mediana(buenas) : buenas[0];
  }
  // la tanda: una fila por escenario y variante, en el orden del plan, con su resumen (las que no se pudieron medir llevan `fallo`)
  function tanda(pasos, medidas) {
    const grupos = new Map();
    pasos.forEach((p, i) => {
      const k = p.escenario + '|' + p.variante;
      if (!grupos.has(k)) grupos.set(k, { escenario: p.escenario, variante: p.variante, medidas: [] });
      grupos.get(k).medidas.push(medidas[i]);
    });
    return { v: 1, pasos: [...grupos.values()].map(g => Object.assign({ escenario: g.escenario, variante: g.variante }, junta(g.medidas))) };
  }
  const medidos = t => t.pasos.filter(p => !p.fallo);
  const de = (t, escenario, variante) => medidos(t).find(p => p.escenario === escenario && p.variante === variante) || null;
  const vaBien = p => p.fps >= UMBRAL.fps && p.p1 >= UMBRAL.p1;
  // cómo se lee una tanda: por escenario, cómo va con todo pintado y cuántos fps se ganan con cada variante, de más a menos
  function lectura(t) {
    const ids = [...new Set(t.pasos.map(p => p.escenario))];
    return ids.map(id => {
      const todo = de(t, id, 'todo');
      const ganan = !todo ? [] : medidos(t).filter(p => p.escenario === id && p.variante !== 'todo')
        .map(p => ({ variante: p.variante, fps: p.fps, gana: r1(p.fps - todo.fps) })).sort((a, b) => b.gana - a.gana);
      return { escenario: id, todo, bien: !!todo && vaBien(todo), ganan };
    });
  }
  // qué ha empeorado de la tanda `antes` a `ahora`: los pasos medidos en las dos cuyo fps medio baja más que el umbral
  function empeora(antes, ahora, umbral = UMBRAL.peor) {
    const peores = [];
    for (const p of medidos(ahora)) {
      const a = de(antes, p.escenario, p.variante);
      if (a && p.fps < a.fps * (1 - umbral)) peores.push({ escenario: p.escenario, variante: p.variante, antes: a.fps, ahora: p.fps, baja: r1((1 - p.fps / a.fps) * 100) });
    }
    return peores.sort((x, y) => y.baja - x.baja);
  }
  return Object.freeze({ PARTES, EQUIPOS, ESCENARIOS, TIEMPOS, UMBRAL, PAUSA_MS, variantes, plan, duracion, resumen, tanda, lectura, empeora });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_REGLAS;
