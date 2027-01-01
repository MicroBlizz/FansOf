// Fans Of · /gestion, CIUDAD (dominio): lo que Yoshi ha generado para una tarea, para enseñarlo en su ficha. Puro.
'use strict';
CIUDAD.Pedidos = (() => {
  const { alta } = CIUDAD.Texto;
  const nombre = titulo => alta((titulo || 'Pedido').replace(/^Generar \[[^\]]*\]:\s*/, '').replace(/\s*\(t\d+\)$/, ''));

  function deTarea(pedidos, tarea, enlaceRecursos) {
    return pedidos.filter(p => p.tarea === tarea).sort((a, b) => Date.parse(b.cuando) - Date.parse(a.cuando))
      .map(p => ({ nombre: nombre(p.titulo), archivos: p.archivos, cargados: p.en_main, cuando: p.cuando, enlace: enlaceRecursos(p) }));
  }

  return { deTarea };
})();
