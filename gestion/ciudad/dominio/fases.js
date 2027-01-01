// Fans Of · /gestion, CIUDAD (dominio): el grafo de una tarea en columnas (los vagones y la pizarra). Puro.
// El servidor solo asegura que los nodos son una lista: aquí los ids pasan a texto y lo que no vale se deja fuera, para que un grafo mal hecho no deje sin ciudad.
// El dibujo recorre las dependencias de forma recursiva, así que aquí se quitan las que faltan y las que cierran un ciclo.
'use strict';
CIUDAD.Fases = (() => {
  const NODO = { falla: 'e', pasa: 'd', hecho: 'd', en_curso: 'n', parcial: 'n', bloqueado: 'b' };

  function porId(nodos) {
    const m = new Map();
    for (const n of nodos) if (n && n.id != null && n.id !== '' && !m.has(String(n.id))) m.set(String(n.id), { ...n, id: String(n.id), depende: Array.isArray(n.depende) ? n.depende.map(String) : [] });
    return m;
  }

  // devuelve los nodos con solo las dependencias que valen y su columna (el camino más largo hasta ellos)
  function ordena(nodos) {
    const mapa = porId(nodos), hechos = new Map(), abiertos = new Set();
    function visita(n) {
      if (hechos.has(n.id)) return hechos.get(n.id).columna;
      abiertos.add(n.id);
      let columna = 0;
      const depende = [];
      for (const id of n.depende) {
        if (!mapa.has(id) || abiertos.has(id)) continue;
        depende.push(id);
        columna = Math.max(columna, visita(mapa.get(id)) + 1);
      }
      abiertos.delete(n.id);
      hechos.set(n.id, { depende, columna });
      return columna;
    }
    for (const n of mapa.values()) visita(n);
    return [...mapa.values()].map(n => ({ id: n.id, titulo: String(n.titulo || n.id), estado: NODO[n.estado] || 'p', ...hechos.get(n.id) }));
  }

  // «dd/n/pp»: una letra por caja y una barra entre columnas
  function texto(ordenados) {
    const columnas = [];
    for (const n of ordenados) (columnas[n.columna] = columnas[n.columna] || []).push(n.estado);
    return columnas.map(c => c.join('')).join('/');
  }

  return { ordena, texto };
})();
