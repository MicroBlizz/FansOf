// Fans of Armada · adaptador · ANIMACIÓN: reproduce en pantalla la ejecución de un turno ya calculado (sus cuadros y sucesos). Es el único
// sitio con reloj de verdad: el dominio no lo necesita. La parte que elige qué pintar en cada instante es pura y recibe el avance.
'use strict';
AR.animacion = (() => {
  const VIDA_TRAZA = 0.5;   // segundos de turno que se ve un disparo
  const VIDA_HAZ = 0.25;    // lo que tarda en apagarse un haz tras su último suceso: mientras llegan sucesos de haz, la línea se sostiene
  const DERRIBO = 0.65;
  // el radio del escudo de una nave en pantalla (los arcos del escudo y donde acaba un disparo que para): el que traiga su foto o, si no,
  // 0,75 de su largo
  const radioEscudo = n => n.radioEscudo || n.largo * 0.75;
  const PARADOS = ['impacto', 'choque', 'derribado', 'perdido'];
  // de dónde sale el disparo de una torre: su anclaje sobre la nave (`pos`, en fracción del largo, girado con la nave) o, sin él, el centro
  function boca(nave, torre) {
    const t = nave && nave.torres && nave.torres[torre];
    if (!t || !t.pos) return nave;
    const r = nave.orientacion * Math.PI / 180;
    const x = t.pos[0] * nave.largo;
    const y = t.pos[1] * nave.largo;
    return { x: nave.x + x * Math.cos(r) - y * Math.sin(r), y: nave.y + x * Math.sin(r) + y * Math.cos(r) };
  }

  // el punto donde acaba un disparo: uno que el escudo para entero, en el borde del escudo (del lado del que dispara); el resto, en la
  // nave. Un misil derribado sin punto en su suceso, a media distancia
  function finDe(s, de, a) {
    if (s.suceso === 'derribado') return s.punto || { x: de.x + (a.x - de.x) * DERRIBO, y: de.y + (a.y - de.y) * DERRIBO };
    const q = s.quitado;
    if (!q || !(q.escudo > 0) || q.blindaje + q.casco > 0) return a;
    const d = Math.hypot(de.x - a.x, de.y - a.y) || 1;
    const r = radioEscudo(a);
    return { x: a.x + (de.x - a.x) * r / d, y: a.y + (de.y - a.y) * r / d };
  }
  // un derribo con su punto y la nave que lo hizo: el estallido en el punto y una trazadora corta desde esa nave; sin ellos, como antes
  function derribo(s, edad, donde) {
    const por = donde(s.por);
    if (s.punto && por) return { de: por, a: s.punto, tipo: s.tipo, edad, fin: 'derribado', antimisil: true };
    const de = donde(s.de);
    return { de, a: finDe(s, de, donde(s.a)), tipo: s.tipo, edad, fin: 'derribado' };
  }
  // una traza de un disparo que acaba: en la nave o en su escudo (la línea solo la lleva el impacto instantáneo: el railgun)
  function golpe(s, edad, donde) {
    const de = s.instantaneo ? boca(donde(s.de), s.torre) : donde(s.de);
    const blanco = donde(s.a);
    const a = finDe(s, de, blanco);
    const t = { de, a, tipo: s.tipo, edad, fin: a === blanco ? 'nave' : 'escudo' };
    if (s.instantaneo) t.railgun = true;
    return t;
  }
  function traza(s, edad, donde) {
    if (s.suceso === 'choque') return { de: s.punto, a: s.punto, tipo: s.escudos && s.escudos.length ? 'energia' : 'explosiva', edad };   // el de escudos, del color de la energía
    if (s.suceso === 'derribado') return derribo(s, edad, donde);
    if (s.suceso === 'perdido') return { de: s.punto, a: s.punto, tipo: s.tipo, edad, fin: 'perdido' };
    return golpe(s, edad, donde);
  }
  // los haces encendidos en el instante t: uno por torre (la que tiene un suceso de haz en los últimos VIDA_HAZ segundos), de su torre al
  // blanco o al borde de su escudo si solo quitó escudo
  function haces(sucesos, donde, t) {
    const vivos = new Map();
    for (const s of sucesos) {
      if (s.suceso === 'haz' && s.t <= t && t - s.t < VIDA_HAZ) vivos.set(`${s.de}:${s.torre}`, s);
    }
    return [...vivos.values()].map(s => {
      const de = boca(donde(s.de), s.torre);
      const blanco = donde(s.a);
      const a = finDe(s, de, blanco);
      return { de, a, tipo: s.tipo, edad: (t - s.t) / VIDA_HAZ, fin: a === blanco ? 'nave' : 'escudo', haz: true };
    });
  }
  // los disparos recientes en el instante t, con los puntos entre los que van en ese cuadro y cómo acaban (`fin`: 'nave', 'escudo',
  // 'derribado' o 'perdido'); `haz` y `railgun` marcan lo que lleva línea; los choques, como un aro en su punto
  function trazas(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const recientes = sucesos.filter(s => PARADOS.includes(s.suceso) && s.t <= t && t - s.t < VIDA_TRAZA);
    return [...recientes.map(s => traza(s, (t - s.t) / VIDA_TRAZA, donde)), ...haces(sucesos, donde, t)];
  }
  // las reparaciones de la nave taller en el instante t: una línea de la taller a cada nave que repara en los últimos VIDA_HAZ segundos
  function reparaciones(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const vivas = new Map();
    for (const s of sucesos) {
      if (s.suceso === 'reparacion' && s.t <= t && t - s.t < VIDA_HAZ) vivas.set(`${s.de}:${s.a}`, s);
    }
    return [...vivas.values()].map(s => ({ de: donde(s.de), a: donde(s.a) })).filter(r => r.de && r.a);
  }
  // los bombardeos del fuego de apoyo en el instante t (ADR 351): un aro rojo que crece hasta el radio de su zona en VIDA_TRAZA segundos
  function bombardeos(sucesos, t) {
    return sucesos.filter(s => s.suceso === 'bombardeo' && s.t <= t && t - s.t < VIDA_TRAZA)
      .map(s => ({ punto: s.punto, radio: s.radio, edad: (t - s.t) / VIDA_TRAZA }));
  }
  // la chatarra que lleva el jugador en el instante t: la del final del turno menos la que aún no ha recogido
  function recogidaEn(resultado, t) {
    const falta = (resultado.sucesos || []).filter(s => s.suceso === 'chatarra' && s.t > t).reduce((a, s) => a + s.valor, 0);
    return (resultado.recogida ?? 0) - falta;
  }
  // lo que se pinta cuando el turno va por la fracción f (de 0 a 1), con ese avance para la barra de progreso y los proyectiles que vuelan
  // en ese cuadro
  function vistaEn(resultado, turno, mapa, f) {
    const ultimo = resultado.cuadros.length - 1;
    const i = Math.max(0, Math.min(ultimo, Math.floor(f * resultado.cuadros.length)));
    const cuadro = resultado.cuadros[i];
    const vuelos = resultado.vuelos || [];
    const restos = resultado.restos || [];
    return { mapa, naves: cuadro, proyectiles: vuelos[Math.min(i, vuelos.length - 1)] || [], chatarra: restos[Math.min(i, restos.length - 1)] || [],
      trazas: trazas(resultado.sucesos, cuadro, i * turno.paso), reparaciones: reparaciones(resultado.sucesos, cuadro, i * turno.paso), bombardeos: bombardeos(resultado.sucesos, i * turno.paso), recogida: recogidaEn(resultado, i * turno.paso), avance: f };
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
  return { reproduce, vistaEn, radioEscudo, boca, reparaciones, bombardeos };
})();
