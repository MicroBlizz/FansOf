// Fans of Armada · adaptador · ANIMACIÓN: reproduce en pantalla la ejecución de un turno ya calculado (sus cuadros y sucesos). Es el único
// sitio con reloj de verdad: el dominio no lo necesita. La parte que elige qué pintar en cada instante es pura y recibe el avance.
'use strict';
AR.animacion = (() => {
  const VIDA_TRAZA = 0.5;   // segundos de turno que se ve un disparo

  // los disparos recientes en el instante t, con los puntos entre los que van en ese cuadro; los choques, como un aro en su punto
  function trazas(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const recientes = sucesos.filter(s => (s.suceso === 'impacto' || s.suceso === 'choque') && s.t <= t && t - s.t < VIDA_TRAZA);
    return recientes.map(s => {
      const edad = (t - s.t) / VIDA_TRAZA;
      if (s.suceso === 'choque') return { de: s.punto, a: s.punto, tipo: 'explosiva', edad };
      return { de: donde(s.de), a: donde(s.a), tipo: s.tipo, edad };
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
  return { reproduce, vistaEn };
})();
