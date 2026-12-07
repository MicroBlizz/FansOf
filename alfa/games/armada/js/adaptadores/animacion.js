// Fans of Armada · adaptador · ANIMACIÓN: reproduce en pantalla la ejecución de un turno ya calculado (sus cuadros y sucesos). Es el único
// sitio con reloj de verdad: el dominio no lo necesita. La parte que elige qué pintar en cada instante es pura y recibe el avance.
'use strict';
AR.animacion = (() => {
  const VIDA_TRAZA = 0.5;   // segundos de turno que se ve un disparo

  const DERRIBO = 0.65;
  // el radio del escudo de una nave en pantalla (los arcos del escudo y donde acaba un disparo que para)
  const radioEscudo = n => n.largo * 0.75;   // a qué parte del camino derriba la defensa puntual un misil
  const PARADOS = ['impacto', 'choque', 'derribado'];

  // el punto donde acaba un disparo: un misil derribado, a media distancia; uno que el escudo para entero, en el borde del escudo (del
  // lado del que dispara); el resto, en la nave
  function finDe(s, de, a) {
    if (s.suceso === 'derribado') return { x: de.x + (a.x - de.x) * DERRIBO, y: de.y + (a.y - de.y) * DERRIBO };
    const q = s.quitado;
    if (!q || !(q.escudo > 0) || q.blindaje + q.casco > 0) return a;
    const d = Math.hypot(de.x - a.x, de.y - a.y) || 1;
    const r = radioEscudo(a);
    return { x: a.x + (de.x - a.x) * r / d, y: a.y + (de.y - a.y) * r / d };
  }
  // los disparos recientes en el instante t, con los puntos entre los que van en ese cuadro y cómo acaban (`fin`: 'nave', 'escudo' o
  // 'derribado'); los choques, como un aro en su punto
  function trazas(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const recientes = sucesos.filter(s => PARADOS.includes(s.suceso) && s.t <= t && t - s.t < VIDA_TRAZA);
    return recientes.map(s => {
      const edad = (t - s.t) / VIDA_TRAZA;
      if (s.suceso === 'choque') return { de: s.punto, a: s.punto, tipo: 'explosiva', edad };
      const de = donde(s.de);
      const a = finDe(s, de, donde(s.a));
      const fin = s.suceso === 'derribado' ? 'derribado' : (a === donde(s.a) ? 'nave' : 'escudo');
      return { de, a, tipo: s.tipo, edad, fin };
    });
  }
  // lo que se pinta cuando el turno va por la fracción f (de 0 a 1), con ese avance para la barra de progreso
  function vistaEn(resultado, turno, mapa, f) {
    const ultimo = resultado.cuadros.length - 1;
    const i = Math.max(0, Math.min(ultimo, Math.floor(f * resultado.cuadros.length)));
    const cuadro = resultado.cuadros[i];
    return { mapa, naves: cuadro, trazas: trazas(resultado.sucesos, cuadro, i * turno.paso), avance: f };
  }
  // reproduce el turno durante `duracion` milisegundos pintando con pinta(vista), y avisa al acabar. El reloj empieza en el primer
  // fotograma: la hora que da el navegador a un fotograma puede ser anterior al instante en que se pidió
  function reproduce(resultado, cfg, duracion, pinta, alAcabar) {
    let inicio = null;
    const paso = ahora => {
      if (inicio === null) inicio = ahora;
      const f = Math.min(1, Math.max(0, (ahora - inicio) / duracion));
      pinta(vistaEn(resultado, cfg.turno, cfg.mapa, f));
      if (f < 1) requestAnimationFrame(paso);
      else alAcabar();
    };
    requestAnimationFrame(paso);
  }
  return { reproduce, vistaEn, radioEscudo };
})();
