// Fans Of · /gestion, CIUDAD (dominio): el registro de entregas (ADR 499) convertido en puerto y barco. En el puerto, lo que está en main y espera la alfa; a bordo,
// lo que está en la alfa y espera la release; y de cada tarea abierta, lo que ya ha mandado. Puro. Sin registro en la respuesta, el puerto sale cerrado.
// CIUDAD.Entregas.lee(respuesta, { barrioDe(tarea), enlaceTarea(id), nombreJuego(id) }) → null, o { envios(id), trenes, carga, llegadas, barrios, mar }
'use strict';
CIUDAD.Entregas = (() => {
  const { alta, corta, direccion } = CIUDAD.Texto;
  const { Barrios } = CIUDAD;
  const COMMIT = 'https://github.com/MicroBlizz/FansOf-dev/commit/';
  const LARGO = 104;
  const AVISO = { en_curso: 'aún en marcha', en_revision: 'sin visto bueno', hecho: '' };   // en otra columna: ha vuelto atrás en el tablero
  const PERSONA = { arkioner: 'Arkioner', pepins: 'Pepins' };

  // el número de tarea ya se enseña aparte
  const limpio = s => s.replace(/\s*\(tareas? #?\d+( del tablero)?\)/i, '');
  const donde = c => (c.en_release ? 'produccion' : c.en_alfa ? 'barco' : 'puerto');
  const pinta = c => ({ h: c.commit, texto: limpio(c.titulo), enlace: COMMIT + c.commit });

  // los commits de cada tarea en un sitio; los que no dicen tarea van cada uno por su cuenta
  function porTarea(commits) {
    const tareas = new Map(), sueltos = [];
    for (const c of commits) {
      if (!c.tareas.length) sueltos.push(c);
      for (const id of c.tareas) tareas.set(id, [...(tareas.get(id) || []), c]);
    }
    return { tareas, sueltos };
  }

  // un envío por release, del más nuevo al más viejo, y delante lo que aún está de camino
  function envios(commits) {
    const grupos = new Map();
    for (const c of commits) {
      const d = donde(c), llave = d === 'produccion' ? c.en_release : d;
      if (!grupos.has(llave)) grupos.set(llave, { donde: d, ...(d === 'produccion' && { cuando: c.en_release }), commits: [] });
      grupos.get(llave).commits.push(pinta(c));
    }
    const orden = e => (e.donde === 'puerto' ? Infinity : e.donde === 'barco' ? Number.MAX_VALUE : Date.parse(e.cuando));
    return [...grupos.values()].sort((a, b) => (orden(a) < orden(b) ? 1 : -1));
  }

  const releases = (lista, nombreJuego) => lista.map(r => {
    const n = r.juegos.length;
    const nombre = !n ? 'lo común de la web' : n > 3 ? n + ' juegos' : r.juegos.map(j => Barrios.nombre(j, nombreJuego)).join(', ');
    return { cuando: r.cuando, parada: 'produccion', barrio: n === 1 ? r.juegos[0] : 'comun', nombre };
  });

  // lo que dice el mar: tras una vuelta atrás la publicación diaria se para hasta la siguiente release a mano
  function mar(salida, zarpe) {
    if (salida && salida.tipo === 'vuelta_atras') return 'La última publicación se ha deshecho: lo que llevaba no está en producción y no zarpa nada hasta publicar a mano.';
    return 'Zarpa cuando se publica, a las 8:34 y a las 17:04. ' + (zarpe ? `El último salió con ${zarpe.nombre}. ` : '') + 'Lleva lo que ya está en la alfa.';
  }

  function lee(r, ctx) {
    if (!r.commits) return null;
    const fichas = new Map([...(r.tareas || []), ...(r.cerradas || [])].map(t => [t.id, t]));
    const todo = porTarea(r.commits);
    const en = sitio => porTarea(r.commits.filter(c => donde(c) === sitio));

    // una tarea que no está en el tablero (un número mal escrito) se ve igual, con su número
    const rotulo = id => {
      const t = fichas.get(id);
      if (!t) return { nombre: 'Tarea ' + id, barrio: 'comun', numero: id };
      const barrio = ctx.barrioDe(t);
      return { nombre: Barrios.pela(t.corto, barrio), barrio, numero: id, ficha: t };
    };
    const suelto = c => ({ nombre: corta(alta(limpio(c.titulo)), LARGO), barrio: 'comun' });

    function tren(q, id, commits) {
      const hilo = q.ficha && direccion(q.ficha.hilo), quien = q.ficha && PERSONA[q.ficha.responsable];
      return {
        id, barrio: q.barrio, nombre: q.nombre, parada: 'alfa', movida: commits[commits.length - 1].cuando, nota: 'Está en main y espera a la próxima alfa.', envios: envios(commits),
        ...(quien && { de: quien }), ...(q.ficha && { detalle: ctx.enlaceTarea(q.numero) }), ...(hilo && { enlace: hilo }),
      };
    }
    function bulto(q, commits) {
      const { ficha, ...resto } = q;
      const nota = !ficha ? (q.numero ? '' : 'commit sin número de tarea') : ficha.estado in AVISO ? AVISO[ficha.estado] : 'sin terminar';
      return { ...resto, ...(ficha && { enlace: direccion(ficha.hilo) || ctx.enlaceTarea(q.numero) }), commits: commits.map(pinta), pide: !!ficha && ficha.estado !== 'hecho', nota };
    }

    const salidas = r.salidas || [], zarpes = releases(salidas.filter(s => s.tipo === 'release'), ctx.nombreJuego);
    const muelle = en('puerto'), bordo = en('barco');
    const trenes = [...[...muelle.tareas].map(([id, cs]) => tren(rotulo(id), `t${id}-tren`, cs)), ...muelle.sueltos.map(c => tren(suelto(c), 'c' + c.commit, [c]))];
    const carga = [...bordo.sueltos.map(c => bulto(suelto(c), [c])), ...[...bordo.tareas].map(([id, cs]) => bulto(rotulo(id), cs))].sort((a, b) => a.pide - b.pide);
    return {
      envios: id => envios(todo.tareas.get(id) || []),
      trenes, carga,
      llegadas: [...trenes.map(t => ({ cuando: t.movida, tarea: t.id, nombre: t.nombre, barrio: t.barrio, parada: 'alfa' })), ...zarpes],
      barrios: [...trenes, ...carga].map(q => q.barrio),
      mar: mar(salidas[salidas.length - 1], zarpes[zarpes.length - 1]),
    };
  }

  return { lee };
})();
