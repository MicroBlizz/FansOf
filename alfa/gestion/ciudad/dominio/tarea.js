// Fans Of · /gestion, CIUDAD (dominio): una tarea del servidor convertida en su caseta (parada, lo pendiente, fases) y en sus llegadas. Puro.
'use strict';
CIUDAD.Tarea = (() => {
  const { alta, corta, limpia, direccion } = CIUDAD.Texto;
  const { Barrios, Fases, Pedidos } = CIUDAD;
  const PERSONAS = { arkioner: 'Arkioner', pepins: 'Pepins' };
  const PARADA = { en_curso: 'obras', en_revision: 'revisar' };
  const LARGO = 104;

  const historial = t => t.historial || [];
  const cuandoPaso = (t, estado) => (historial(t).filter(h => h.a === estado).pop() || {}).cuando;
  const nombre = (t, barrio) => Barrios.pela(t.corto || 'Tarea ' + t.id, barrio);

  // 'tuya' solo si lo que espera empieza por el nombre de quien mira; en cualquier otro caso se deja tal cual
  function esperando(texto, quien) {
    const yo = PERSONAS[quien];
    const m = yo && new RegExp('^' + yo + '\\s*:\\s*(.+)$', 'is').exec(texto);
    return m ? { tipo: 'tuya', texto: alta(m[1]) } : { tipo: 'espera', texto };
  }

  function siguiente(grafo, nodos) {
    return grafo && nodos.find(n => n.id === String(grafo.siguiente) && n.estado !== 'd');
  }

  // solo si el último paso de la tarea fue volver de revisión
  function cambios(t) {
    const h = historial(t).slice(-1)[0];
    const texto = h && h.de === 'en_revision' && h.a === 'en_curso' ? alta(limpia(h.nota)) : '';
    return texto ? { tipo: 'cambios', texto } : null;
  }

  // por orden de urgencia: un fallo, lo que se espera, el siguiente paso y los últimos cambios pedidos
  function pendiente(t, nodos, quien) {
    const mal = nodos.find(n => n.estado === 'e');
    if (mal) return { tipo: 'fallo', texto: corta(mal.titulo, LARGO) };
    const espera = limpia(t.esperando);
    if (espera) return esperando(espera, quien);
    const sig = siguiente(t.grafo, nodos);
    if (sig) return { tipo: 'paso', texto: corta(sig.titulo, LARGO) };
    return cambios(t);
  }

  function conGrafo(o, nodos) {
    if (!nodos.length) return;
    o.fases = Fases.texto(nodos);
    o.pizarra = nodos.map(n => [n.id, corta(n.titulo, LARGO), n.depende, n.estado]);
  }

  function segunParada(o, t, nodos, quien) {
    if (o.parada === 'obras') {
      const p = pendiente(t, nodos, quien);
      if (p) o.pendiente = p;
      return;
    }
    const alfa = /b(\d{4,})\b/.exec(t.alfa || '');
    if (alfa) o.nota = `Está en la alfa ${alfa[1]}.`;
  }

  function enlaces(o, t, ctx) {
    o.detalle = ctx.enlaceTarea(t.id);
    const hilo = direccion(t.hilo);
    if (hilo) o.enlace = hilo;
    const pedidos = Pedidos.deTarea(ctx.pedidos, t.id, ctx.enlaceRecursos);
    if (pedidos.length) o.pedidos = pedidos;
  }

  const movida = (t, ahora) => t.actualizado || (historial(t).slice(-1)[0] || {}).cuando || ahora;

  // null si no tiene caseta (las hechas solo cuentan como llegada)
  function caseta(t, barrio, ctx) {
    const parada = PARADA[t.estado];
    if (!parada) return null;
    const nodos = Fases.ordena(t.grafo && Array.isArray(t.grafo.nodos) ? t.grafo.nodos : []);
    const o = {
      id: 't' + t.id, barrio, nombre: nombre(t, barrio), parada, movida: movida(t, ctx.ahora),
    };
    if (t.responsable) o.de = alta(t.responsable);
    segunParada(o, t, nodos, ctx.quien);
    conGrafo(o, nodos);
    enlaces(o, t, ctx);
    return o;
  }

  // dónde está ahora y desde cuándo: de una hecha no se cuenta su paso por revisión
  const LLEGA = { en_revision: 'revisar', hecho: 'hecha' };
  function llegadas(t, barrio) {
    const cuando = LLEGA[t.estado] && cuandoPaso(t, t.estado);
    return cuando ? [{ cuando, tarea: 't' + t.id, nombre: nombre(t, barrio), barrio, parada: LLEGA[t.estado] }] : [];
  }

  return { caseta, llegadas };
})();
