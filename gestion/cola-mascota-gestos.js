// Fans Of · /gestion: los GESTOS secretos de Semaforín con el dedo y con el móvil (tarea 590): cosquillas (el dedo apretado va y viene encima),
// lanzarlo hacia arriba, pellizcarlo con dos dedos y agitar el móvil. Escucha los eventos del navegador y, cuando un gesto se cumple
// (las reglas son de cola-mascota-secretos.js), llama a `dispara(nombre)`. Lo instala cola-mascota.js al montar el semáforo.
'use strict';
const COLA_MASCOTA_GESTOS = (() => {
  const S = COLA_MASCOTA_SECRETOS;
  const ESPERA_MS = 2500;   // tras un secreto de gesto, un rato sin otro (agitar manda muchas muestras seguidas)
  /** Engancha los gestos. `o`: { caja (el div del semáforo), svg () (el dibujo), dispara (nombre), mueve () (el dedo se ha movido: no es un toque quieto) }. */
  function instala(o) {
    const dedos = new Map();   // pointerId → { x, y, t } del momento en que apretó encima
    let puntos = [], d0 = 0, muestras = [], ultimo = -1e9;
    const lanza = n => { const ahora = performance.now(); if (ahora - ultimo < ESPERA_MS) return; ultimo = ahora; puntos = []; d0 = 0; o.dispara(n); };
    const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    o.caja.addEventListener('pointerdown', ev => {
      const s = o.svg(); if (!s || !s.contains(ev.target)) return;
      dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, ini: { y: ev.clientY, t: performance.now() } });
      puntos = [{ x: ev.clientX, t: performance.now() }];
      d0 = dedos.size === 2 ? distancia() : 0;
    });
    document.addEventListener('pointermove', ev => {
      const d = dedos.get(ev.pointerId); if (!d) return;
      const ahora = performance.now();
      if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) > 10) o.mueve();   // desde donde apretó: ya no es un toque quieto (sin voltereta)
      d.x = ev.clientX; d.y = ev.clientY;
      if (dedos.size === 2) { if (S.pellizco(d0, distancia())) lanza('pequeno'); return; }
      puntos.push({ x: ev.clientX, t: ahora }); puntos = puntos.filter(p => ahora - p.t < 1500);
      if (S.cosquillas(puntos, ahora)) lanza('carcajada');
    });
    const suelta = ev => {
      const d = dedos.get(ev.pointerId); if (!d) return;
      dedos.delete(ev.pointerId);
      if (ev.type === 'pointerup' && !dedos.size && S.lanzado(d.ini, { y: ev.clientY, t: performance.now() })) lanza('vuela');
    };
    document.addEventListener('pointerup', suelta); document.addEventListener('pointercancel', suelta);
    // agitar: la fuerza con la gravedad (los navegadores que la dan; en el ordenador no llega nada y este secreto no sale)
    window.addEventListener('devicemotion', ev => {
      const a = ev.accelerationIncludingGravity; if (!a || a.x === null || o.caja.hidden) return;
      const ahora = performance.now();
      muestras.push({ a: Math.hypot(a.x, a.y, a.z), t: ahora }); muestras = muestras.filter(m => ahora - m.t < 1000);
      if (S.agitado(muestras, ahora)) { muestras = []; lanza('mareo'); }
    });
  }
  return { instala };
})();
