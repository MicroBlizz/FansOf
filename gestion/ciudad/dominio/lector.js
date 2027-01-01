// Fans Of · /gestion, CIUDAD (dominio): de la respuesta de gestion_ciudad al formato de ciudad que entiende el dibujo. Puro: sin reloj, DOM ni red.
// Es el único sitio que sabe cómo trabaja FansOf. Sin el registro de entregas en la respuesta (SQL 366), el puerto y el mar salen cerrados.
// CIUDAD.lee(respuesta, { ahora (ISO), enlaceTarea(id), enlaceRecursos(pedido), nombreJuego(id), semaforo (datos o null) })
'use strict';
(() => {
  const { Barrios, Tarea, Fabrica, Entregas } = CIUDAD;
  const MAXIMO_LLEGADAS = 40;
  const CERRADO = 'cerrado: el servidor no manda el registro de entregas';
  const MIRA = { arkioner: 'Arkioner', pepins: 'Pepins' };

  const paradas = entregas => [
    { id: 'obras', nombre: 'Obras', dibujo: 'obras' },
    { id: 'revisar', nombre: 'Para revisar', dibujo: 'caseta' },
    { id: 'alfa', nombre: 'Puerto', dibujo: 'anden', nota: entregas ? 'en main, espera a la alfa' : CERRADO },
    { id: 'produccion', nombre: 'Producción', dibujo: 'mar', nota: entregas ? entregas.mar : CERRADO, barco: 'El barco' },
  ];

  const listas = r => ({ tareas: r.tareas || [], porJuego: r.por_juego || [], pedidos: r.pedidos || [], hoy: r.hoy || [], yoshi: r.yoshi || [] });

  function reparte(tareas, ctx, entregas) {
    const casetas = [], llegadas = [];
    for (const t of tareas) {
      const barrio = ctx.barrioDe(t);
      const c = Tarea.caseta(t, barrio, ctx);
      const envios = c && entregas ? entregas.envios(t.id) : [];
      if (envios.length) c.envios = envios;
      if (c) casetas.push(c);
      llegadas.push(...Tarea.llegadas(t, barrio));
    }
    if (entregas) llegadas.push(...entregas.llegadas);
    llegadas.sort((a, b) => Date.parse(a.cuando) - Date.parse(b.cuando));
    return { casetas, llegadas: llegadas.slice(-MAXIMO_LLEGADAS) };
  }

  CIUDAD.lee = (respuesta, opciones) => {
    const { tareas, porJuego, pedidos, hoy, yoshi } = listas(respuesta);
    const juegos = new Set(porJuego.map(q => q.juego));
    const ctx = { ...opciones, quien: respuesta.quien, pedidos, barrioDe: t => Barrios.de(t.corto || '', t.juego, juegos) };
    const entregas = Entregas.lee(respuesta, ctx);
    const { casetas, llegadas } = reparte(tareas, ctx, entregas);
    const abiertos = [...new Set(casetas.map(c => c.barrio))];
    const mira = MIRA[respuesta.quien];
    return {
      formato: 1, id: 'fansof', nombre: 'FansOf', leido: opciones.ahora, ...(mira && { mira }),
      paradas: paradas(entregas),
      // también los de las llegadas y el puerto, para que lleven su nombre; el dibujo solo da sitio a los que tienen casetas
      barrios: Barrios.lista([...new Set([...abiertos, ...llegadas.map(l => l.barrio), ...(entregas ? entregas.barrios : [])])], porJuego, opciones.nombreJuego),
      calma: Barrios.calma(abiertos, porJuego, opciones.nombreJuego),
      edificios: Fabrica.edificios(Barrios.total(porJuego, 'esperan'), Barrios.total(porJuego, 'ideas')),
      cintas: Fabrica.cintas(hoy, yoshi),
      parque: { total: Barrios.total(porJuego, 'hechas'), texto: 'Cada árbol es una tarea terminada.' },
      tareas: [...casetas, ...(entregas ? entregas.trenes : [])], llegadas,
      ...(entregas && { carga: entregas.carga }), ...(opciones.semaforo && { semaforo: opciones.semaforo }),
    };
  };
})();
