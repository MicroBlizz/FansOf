// Fans Of · /gestion, CIUDAD (dominio): de la respuesta de gestion_ciudad al formato de ciudad que entiende el dibujo. Puro: sin reloj, DOM ni red.
// Es el único sitio que sabe cómo trabaja FansOf. El puerto y el mar van cerrados hasta tener el registro de entregas (tarea 1082).
// CIUDAD.lee(respuesta, { ahora (ISO), enlaceTarea(id), enlaceRecursos(pedido), nombreJuego(id) })
'use strict';
(() => {
  const { Barrios, Tarea, Fabrica } = CIUDAD;
  const MAXIMO_LLEGADAS = 40;
  const CERRADO = 'cerrado hasta tener el registro de entregas';
  const MIRA = { arkioner: 'Arkioner', pepins: 'Pepins' };

  const paradas = () => [
    { id: 'obras', nombre: 'Obras', dibujo: 'obras' },
    { id: 'revisar', nombre: 'Para revisar', dibujo: 'caseta' },
    { id: 'alfa', nombre: 'Puerto', dibujo: 'anden', nota: CERRADO },
    { id: 'produccion', nombre: 'Producción', dibujo: 'mar', nota: CERRADO, barco: 'El barco' },
  ];

  const listas = r => ({ tareas: r.tareas || [], porJuego: r.por_juego || [], pedidos: r.pedidos || [], hoy: r.hoy || [], yoshi: r.yoshi || [] });

  function reparte(tareas, juegos, ctx) {
    const casetas = [], llegadas = [];
    for (const t of tareas) {
      const barrio = Barrios.de(t.corto || '', t.juego, juegos);
      const c = Tarea.caseta(t, barrio, ctx);
      if (c) casetas.push(c);
      llegadas.push(...Tarea.llegadas(t, barrio));
    }
    llegadas.sort((a, b) => Date.parse(a.cuando) - Date.parse(b.cuando));
    return { casetas, llegadas: llegadas.slice(-MAXIMO_LLEGADAS) };
  }

  CIUDAD.lee = (respuesta, opciones) => {
    const { tareas, porJuego, pedidos, hoy, yoshi } = listas(respuesta);
    const juegos = new Set(porJuego.map(q => q.juego));
    const { casetas, llegadas } = reparte(tareas, juegos, { ...opciones, quien: respuesta.quien, pedidos });
    const abiertos = [...new Set(casetas.map(c => c.barrio))];
    const mira = MIRA[respuesta.quien];
    return {
      formato: 1, id: 'fansof', nombre: 'FansOf', leido: opciones.ahora, ...(mira && { mira }),
      paradas: paradas(),
      // también los de las llegadas, para que lleven su nombre; el dibujo solo da sitio a los que tienen casetas
      barrios: Barrios.lista([...new Set([...abiertos, ...llegadas.map(l => l.barrio)])], porJuego, opciones.nombreJuego),
      calma: Barrios.calma(abiertos, porJuego, opciones.nombreJuego),
      edificios: Fabrica.edificios(Barrios.total(porJuego, 'esperan'), Barrios.total(porJuego, 'ideas')),
      cintas: Fabrica.cintas(hoy, yoshi),
      parque: { total: Barrios.total(porJuego, 'hechas'), texto: 'Cada árbol es una tarea terminada.' },
      tareas: casetas, llegadas,
    };
  };
})();
