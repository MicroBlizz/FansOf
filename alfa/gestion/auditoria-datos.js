// Fans Of · /gestion → Auditoría: la parte pura (sin DOM ni red) de la sección. Convierte lo que devuelve gestion_auditoria (servidor/331) en filas de texto
// llano: el cambio de email («pedido» o «terminado»), la compra (con lo reembolsado marcado), los pasos de una compra y el resumen de una cuenta.
// No escapa nada: quien pinta (auditoria.js) escapa cada texto con esc() antes de ponerlo en la página. La fecha se la pasan hecha (fmt).
'use strict';
const GESTION_AUDITORIA_DATOS = (() => {
  const TIPO = { pedido: 'pedido', hecho: 'terminado' };
  const ESTADO = { pagada: 'pagada', reembolsada: 'reembolsada' };
  const lista = L => (Array.isArray(L) ? L : []);
  const texto = v => (v == null || v === '' ? '—' : String(v));
  const tipoEmail = t => TIPO[t] || texto(t);
  const estadoCompra = e => ESTADO[e] || texto(e);
  const euros = n => (typeof n === 'number' && isFinite(n) ? n.toFixed(2).replace('.', ',') + ' €' : '—');
  // Del más nuevo al más viejo (las fechas ISO se comparan como texto); sin fecha, al final
  const masNuevoPrimero = L => lista(L).slice().sort((a, b) => String(b.cuando || b.creado || '').localeCompare(String(a.cuando || a.creado || '')));
  const filaEmail = (e, fmt) => ({ fecha: fmt(e.cuando), tipo: tipoEmail(e.tipo), antes: texto(e.antes), despues: texto(e.despues), usuario: e.usuario || '' });
  const filaLibro = (c, fmt) => ({
    fecha: fmt(c.cuando), juego: texto(c.juego), producto: texto(c.producto), eur: euros(c.eur), pais: texto(c.pais), plataforma: texto(c.plataforma),
    estado: estadoCompra(c.estado), reembolsada: c.estado === 'reembolsada', compra: c.compra == null ? '' : String(c.compra),
  });
  // «pagada el …, reembolsada el …», en el orden en que ocurrió, que es el que manda el servidor (el del libro)
  const pasos = (L, fmt) => (Array.isArray(L) ? L : []).map(p => `${estadoCompra(p.estado)} el ${fmt(p.cuando)}`).join(', ') || 'sin pasos';
  const filaCompra = (c, fmt) => ({
    id: c.id == null ? '' : String(c.id), juego: texto(c.juego), producto: texto(c.producto), eur: euros(c.eur), pais: texto(c.pais), plataforma: texto(c.plataforma),
    estado: estadoCompra(c.estado), reembolsada: c.estado === 'reembolsada', creado: fmt(c.creado), pasos: pasos(c.pasos, fmt),
  });
  const cuenta = (c, fmt) => ({
    usuario: c.usuario || '', email: texto(c.email), pendiente: c.pendiente ? String(c.pendiente) : '', alta: fmt(c.alta),
    emails: masNuevoPrimero(c.emails).map(e => filaEmail(e, fmt)), compras: masNuevoPrimero(lista(c.compras).map(x => ({ ...x, cuando: x.creado }))).map(x => filaCompra(x, fmt)),
  });
  // Lo que se enseña según la respuesta: con `cuentas` es una búsqueda; si no, lo último
  function vista(d, fmt) {
    if (d && Array.isArray(d.cuentas)) return { modo: 'cuentas', cuentas: d.cuentas.map(c => cuenta(c, fmt)) };
    return { modo: 'ultimo', emails: masNuevoPrimero(d && d.emails).map(e => filaEmail(e, fmt)), libro: masNuevoPrimero(d && d.libro).map(c => filaLibro(c, fmt)) };
  }
  return { tipoEmail, estadoCompra, euros, masNuevoPrimero, filaEmail, filaLibro, pasos, filaCompra, cuenta, vista };
})();
