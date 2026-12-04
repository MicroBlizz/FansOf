// Fans of Pop · PRUEBA DE RENDIMIENTO, qué pasaba en cada fotograma lento (adaptador, tarea 456 del tablero, ADR 246): mientras js/pruebas/banco-juego.js
// mide un paso, apunta de cada fotograma de LENTO_MS o más (un tirón) los ms de cada parte del dibujo (el medidor por partes,
// js/pruebas/medidor-partes.js), los efectos que había y los que salieron (PP_FX y PP_ATAQUE_FX), la memoria de JS (performance.memory, solo Chrome) y
// lo que cuenta el navegador de sus fotogramas largos (PerformanceObserver de 'long-animation-frame': scripts, quién los lanzó y render; Chrome
// 123 o más; si no lo hay, el tirón va sin esa parte). Al acabar el paso, js/pruebas/banco-lentos.js elige y deja cortos los tirones más largos.
// Solo lee: no cambia nada del juego. El medidor se enciende mientras mide y se deja como estaba.
'use strict';
const PP_BANCO_TRAZA = (() => {
  const L = PP_BANCO_LENTOS;
  let fotos = [], largos = [], obs = null, inicio = 0, medidorAntes = false, midiendo = false;
  let partesAntes = {}, fxAntes = {}, memoriaAntes = null;

  const conLargos = () => typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame');
  const memoria = () => (performance.memory && performance.memory.usedJSHeapSize ? performance.memory.usedJSHeapSize / 1048576 : null);
  // cuántos efectos hay ahora mismo en pantalla, por clase
  function fx() {
    const a = PP_ATAQUE_FX.estado;
    return { vuelos: PP_FX.vuelos.length, chispas: PP_FX.parts.length, ondas: PP_FX.ondas.length, textos: PP_FX.textos.length, saltos: PP_FX.saltos.length,
      combos: PP_FX.comboCola.length + (PP_FX.combo ? 1 : 0), cositas: a.parts.length, puntos: a.puntos.length, golpes: a.golpes.length, brillos: a.brillos.length };
  }
  // los ms de cada parte del dibujo desde la lectura anterior
  const partes = () => Object.fromEntries(PP_MEDIDOR.lee().map(p => [p.parte, p.ms]));
  // el orden de las llamadas de un fotograma (el juego antes o después que la prueba) no se sabe: de cada parte, lo más que tardó en los dos de alrededor del tirón
  const mayor = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, Math.max(a[k] || 0, b[k] || 0)]));
  // un fotograma largo del navegador, con lo que usa js/pruebas/banco-lentos.js
  function largo(e) {
    const fin = e.startTime + e.duration;
    // render: desde que empiezan estilos y maquetación hasta el final (pintado incluido); lo de renderStart a styleAndLayoutStart son las
    // llamadas de requestAnimationFrame, que ya salen en los scripts
    return { desde: e.startTime, hasta: fin, render: e.styleAndLayoutStart ? fin - e.styleAndLayoutStart : 0,
      scripts: (e.scripts || []).map(s => ({ archivo: s.sourceURL, funcion: s.sourceFunctionName, lanza: s.invoker, ms: s.duration })) };
  }

  // al empezar a medir un paso
  function empieza() {
    para();
    fotos = []; largos = []; inicio = performance.now(); midiendo = true;
    medidorAntes = PP_MEDIDOR.activo; PP_MEDIDOR.poner(true);
    partesAntes = {}; fxAntes = fx(); memoriaAntes = memoria();
    if (!conLargos()) return;
    obs = new PerformanceObserver(lista => { largos.push(...lista.getEntries().map(largo)); });
    obs.observe({ type: 'long-animation-frame', buffered: false });
  }
  // en cada fotograma medido, con su principio y su final (marcas de requestAnimationFrame)
  function fotograma(antes, ahora) {
    if (!midiendo) return;
    const p = partes(), f = fx(), m = memoria(), ms = ahora - antes;
    if (L.esTiron(ms)) fotos.push({ ms, en: antes - inicio, desde: antes, hasta: ahora, partes: mayor(partesAntes, p), fx: f, fxAntes, memoriaAntes, memoriaDespues: m });
    partesAntes = p; fxAntes = f; memoriaAntes = m;
  }
  // al acabar el paso: { tirones, lentos } (js/pruebas/banco-lentos.js), con los fotogramas largos del navegador que caen dentro de cada tirón
  function termina() {
    if (obs) largos.push(...obs.takeRecords().map(largo));
    const conSusLargos = fotos.map(f => Object.assign({}, f, { largos: largos.filter(l => l.desde < f.hasta && l.hasta > f.desde) }));
    para();
    return L.elige(conSusLargos);
  }
  // deja de apuntar y devuelve el medidor a como estaba (también si el paso falla a medias)
  function para() {
    if (obs) { obs.disconnect(); obs = null; }
    if (midiendo) { PP_MEDIDOR.poner(medidorAntes); midiendo = false; }
  }
  return Object.freeze({ empieza, fotograma, termina, para });
})();
