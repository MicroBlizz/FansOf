// Fans Of · /gestion → Jugadores → Auditoría (ADR 426): los cambios de email de las cuentas y el libro de compras. Sin búsqueda enseña lo último (los cambios de
// email y las compras, con lo reembolsado marcado); con un email (el de ahora o uno antiguo) o el id de una cuenta, esa cuenta con su historial y sus compras paso a paso.
// Solo lee: no cambia nada. Datos: gestion_auditoria(token, buscar) (servidor/331). Si el servidor aún no lo tiene, enseña el fallo con su mensaje.
// Usa lo de gestion/index.html: rpc(), leerToken(), esc(), fecha(), textoError() y $(); GESTION_NAV (nav.js) y GESTION_AUDITORIA_DATOS (auditoria-datos.js, antes).
'use strict';
const GESTION_AUDITORIA = (() => {
  const D = GESTION_AUDITORIA_DATOS;
  const pan = document.createElement('div'); pan.id = 'pan-auditoria'; pan.hidden = true;
  pan.innerHTML = '<details class="caja ayuda"><summary>Qué es esto: Auditoría</summary>Cada cambio de email queda anotado (pedido y terminado) y cada compra en el libro, con su reembolso si lo hubo. '
    + 'Busca por un email (el de ahora o uno antiguo) o por el id de una cuenta para ver su historial y sus compras paso a paso. Aquí solo se mira: no se cambia nada.</details>'
    + '<form class="filtros" id="au-form"><input type="text" id="au-buscar" placeholder="correo@gmail.com o id de la cuenta" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Email o id de la cuenta" class="ancho-libre">'
    + '<button class="fuerte" type="submit">Buscar</button><button type="button" id="au-ultimo">Lo último</button></form>'
    + '<div class="aviso" id="au-aviso" role="alert"></div><div class="lista" id="au-lista"></div>';
  $('pan-config').parentNode.appendChild(pan);
  const vacio = t => `<div class="vacio"><b>${esc(t)}</b></div>`;
  const botonCuenta = u => (u ? `<button type="button" data-cuenta="${esc(u)}">Ver cuenta</button>` : '');
  const cambio = e => `<div class="meta">${esc(e.fecha)} · <b>${esc(e.tipo)}</b> · ${esc(e.antes)} → ${esc(e.despues)}</div>`;
  const filaEmail = e => `<div class="caja">${cambio(e)}${botonCuenta(e.usuario)}</div>`;
  const marca = c => (c.reembolsada ? `<span class="estado si">${esc(c.estado)}</span>` : `<span class="estado">${esc(c.estado)}</span>`);   // .estado es el verde de «bien»; .si, el de aviso (gestion.css)
  const filaLibro = c => `<div class="caja${c.reembolsada ? ' apagado' : ''}"><div class="meta">${esc(c.fecha)} · <b>${esc(c.juego)}</b> · ${esc(c.producto)} · ${esc(c.eur)} · ${esc(c.pais)} · ${esc(c.plataforma)} ${marca(c)}</div></div>`;
  const compra = c => `<div class="caja${c.reembolsada ? ' apagado' : ''}"><div class="meta"><b>${esc(c.juego)}</b> · ${esc(c.producto)} · ${esc(c.eur)} · ${esc(c.pais)} · ${esc(c.plataforma)} ${marca(c)}</div>`
    + `<div class="meta">${esc(c.pasos)}</div></div>`;
  const seccion = (titulo, L, f, sin) => `<h3>${esc(titulo)}</h3>` + (L.length ? L.map(f).join('') : vacio(sin));
  function tarjeta(c) {
    return `<article class="cuenta"><div class="cab"><span class="codigo">${esc(c.email)}</span>${c.pendiente ? `<span class="estado si">cambio pendiente a ${esc(c.pendiente)}</span>` : ''}</div>`
      + `<div class="meta">Cuenta ${esc(c.usuario)} · alta ${esc(c.alta)}</div>`
      + seccion('Historial de emails', c.emails, e => `<div class="caja">${cambio(e)}</div>`, 'Sin cambios de email')
      + seccion('Compras', c.compras, compra, 'Sin compras') + '</article>';
  }
  function html(v) {
    if (v.modo === 'cuentas') return v.cuentas.length ? v.cuentas.map(tarjeta).join('') : vacio('No hay ninguna cuenta con ese email.');
    return seccion('Últimos cambios de email', v.emails, filaEmail, 'Aún no hay cambios de email')
      + seccion('Libro de compras', v.libro, filaLibro, 'Aún no hay compras');
  }
  async function cargar(buscar) {
    const q = typeof buscar === 'string' ? buscar.trim() : '';
    $('au-aviso').textContent = '';
    try {
      const d = await rpc('gestion_auditoria', { p_token: leerToken(), p_buscar: q || null });
      $('au-lista').innerHTML = html(D.vista(d, fecha));
    } catch (e) { $('au-aviso').textContent = textoError(e); }
  }
  $('au-form').onsubmit = ev => { ev.preventDefault(); return cargar($('au-buscar').value); };
  $('au-ultimo').onclick = () => { $('au-buscar').value = ''; return cargar(''); };
  $('au-lista').onclick = ev => {
    const b = ev.target.closest('button[data-cuenta]'); if (!b) return;
    $('au-buscar').value = b.dataset.cuenta; return cargar(b.dataset.cuenta);
  };
  GESTION_NAV.seccion({ id: 'auditoria', pan: 'pan-auditoria', etiqueta: 'Auditoría', orden: 8, grupo: 'jugadores', cargar: () => cargar($('au-buscar').value) });
  return { cargar, html, tarjeta };
})();
