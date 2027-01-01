// Del formato de ciudad (docs/gestion/ciudad-formato.md) a lo que se coloca en el mapa. Aquí viven las reglas comunes: cuándo duerme una caseta, cuándo echa humo y de qué color va.
'use strict';
(() => {
  const { LAND, PAINT, hace } = CIUDAD;
  /* horas desde la última señal hasta que la caseta se duerme, y hasta que deja de echar humo */
  const DUERME = 24,
    HUMO = 1,
    TIPO = { biblioteca: ['library', 6.2], ayuntamiento: ['hall', 6], almacen: ['store', 7], fabrica: ['factory', 5] };

  const enObras = (p, horas) => {
    const tipo = p && p.tipo;
    if (tipo === 'fallo') return 'fail';
    if (tipo === 'tuya') return 'block';
    if (horas > DUERME) return 'sleep';
    return tipo === 'espera' ? 'rest' : 'work';
  };
  const estado = (t, horas, patio) => {
    if (t.parada === 'obras') return enObras(t.pendiente, horas);
    return patio >= 0 ? 'done' : 'wait';
  };
  /* los textos que pueden faltar */
  const extras = (t, ya) => ({
    who: t.de || '',
    pend: t.pendiente,
    note: t.nota || '',
    parts: t.fases || '',
    graph: t.pizarra,
    made: (t.pedidos || []).map((p) => ({ ...p, hace: hace(ya - Date.parse(p.cuando)) })),
    sent: t.envios || [],
    link: t.enlace,
    detail: t.detalle
  });
  const tarea = (t, ya, patios, llave) => {
    const since = ya - Date.parse(t.movida),
      horas = since / 36e5,
      patio = patios.findIndex((q) => q.id === t.parada);
    return {
      ...extras(t, ya),
      id: t.id,
      land: llave(t.barrio),
      name: t.nombre,
      state: estado(t, horas, patio),
      yard: patio,
      awake: horas <= DUERME,
      smoky: t.parada === 'obras' && horas <= HUMO,
      since,
      tail: patio < 0 ? '' : 'hace ' + hace(since)
    };
  };
  /* el color de un barrio sale de su id, no de su sitio en la lista: así no cambia cuando otro barrio abre o cierra. Si el suyo está cogido, el siguiente
     libre (por orden de id); con más barrios que colores, se repiten */
  const tonos = (ids, n) => {
    const out = new Map();
    let libres = [];
    for (const id of [...ids].sort()) {
      if (!libres.length) libres = Array.from({ length: n }, (_, i) => i);
      const suyo = [...id].reduce((s, l) => (s * 31 + l.charCodeAt(0)) % 9973, 7) % n,
        tono = libres.reduce((a, b) => ((b - suyo + n) % n < (a - suyo + n) % n ? b : a));
      libres = libres.filter((t) => t !== tono);
      out.set(id, tono);
    }
    return out;
  };
  /* cada barrio, con su nombre y su color; los que solo salen en tareas, llegadas o carga toman el nombre de su id */
  const pinta = (d, llave) => {
    const nombres = new Map(d.barrios.map((b) => [b.id, b.nombre]));
    for (const t of [...d.tareas, ...(d.llegadas || []), ...(d.carga || [])])
      if (!nombres.has(t.barrio)) nombres.set(t.barrio, t.barrio[0].toUpperCase() + t.barrio.slice(1));
    const tonos = CIUDAD.tonos([...nombres.keys()], PAINT.length);
    for (const [b, nombre] of nombres) LAND[llave(b)] = [nombre, ...PAINT[tonos.get(b)]];
  };
  /* dos o tres columnas de barrios, repartidas por altura */
  const reparte = (d, abiertas, llave) => {
    const vivos = d.barrios.map((b) => b.id).filter(abiertas),
      n = Math.max(1, Math.min(3, Math.ceil(vivos.length / 2))),
      columns = Array.from({ length: n }, () => []),
      alto = columns.map(() => 0),
      pone = (b, h) => {
        const i = alto.indexOf(Math.min(...alto));
        columns[i].push(b);
        alto[i] += h;
      };
    for (const b of [...vivos].sort((a, b) => abiertas(b) - abiertas(a))) pone(llave(b), 3 + abiertas(b) * 3);
    if (d.calma && d.calma.lista.length) pone('calm', 6 + Math.ceil(d.calma.lista.length / 10) * 1.45);
    return columns;
  };
  const civicos = (d, columnas) => {
    const ancho = columnas * 15.4 + (d.cintas ? 14 : 0),
      casas = (d.edificios || []).filter((e) => TIPO[e.tipo]),
      hueco = casas.length > 1 ? Math.max(8.6, (ancho - 9) / (casas.length - 1)) : 0;
    return casas.map((e, i) => {
      const [kind, w] = TIPO[e.tipo],
        x = 2 + i * hueco;
      return { kind, at: [x, 0, x + w, 5.6], name: e.nombre, text: e.texto, link: e.enlace };
    });
  };
  /* lo que puede no estar en los datos */
  const zonas = (d) => ({
    news: d.llegadas || [],
    calm: d.calma && d.calma.lista.length ? { name: d.calma.nombre, games: d.calma.lista } : null,
    belts: d.cintas ? d.cintas.lista : null,
    beltsName: d.cintas ? d.cintas.nombre : '',
    /* null si los datos no traen novedades o carga: el puerto no dice nada de lo que no sabe */
    notes: d.novedades || null,
    sinCarga: !d.carga,
    signal: d.semaforo || null,
    park: d.parque || null
  });
  /* los responsables, sin repetir y en orden: su posición en la lista da el color de su ficha */
  const gente = (tareas) => [...new Set(tareas.map((t) => t.who).filter(Boolean))].sort();

  CIUDAD.tonos = tonos;
  CIUDAD.aCiudad = (d) => {
    const ya = Date.parse(d.leido),
      llave = (b) => d.id + '/' + b,
      patios = d.paradas.filter((p) => p.dibujo === 'anden');
    /* la caseta y su tren siguen en el barrio hasta el visto bueno: solo se va lo que ya está en un andén */
    const abiertas = (b) => d.tareas.filter((t) => t.barrio === b && !patios.some((p) => p.id === t.parada)).length;
    pinta(d, llave);
    const tasks = d.tareas.map((t) => tarea(t, ya, patios, llave)),
      columns = reparte(d, abiertas, llave);
    return {
      ...zonas(d),
      id: d.id,
      name: d.nombre,
      read: d.leido,
      stops: d.paradas,
      land: llave,
      columns,
      civic: civicos(d, columns.length),
      yards: patios,
      sea: d.paradas.find((p) => p.dibujo === 'mar') || null,
      load: (d.carga || []).map((q) => ({ ...q, land: llave(q.barrio) })),
      people: gente(tasks),
      tasks
    };
  };
})();
