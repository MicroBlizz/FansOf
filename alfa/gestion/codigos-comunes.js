// Fans Of · /gestion: la pestaña CÓDIGOS de los juegos del sistema común (tarea 118 del tablero, ADR 380). Crear, cambiar, encender y apagar los códigos regalo.
// Para añadir un juego, una entrada en JUEGOS (moneda que da y premios propios). Rouflage sigue con codigos.js (sistema viejo).
// Datos: gestion_codigos_juego(token, juego), gestion_codigo_poner(...) y gestion_codigo_encender(...), servidor/291-codigos-regalo.sql.
// La lógica pura está en codigos-comunes-datos.js. Usa lo de gestion/index.html: rpc(), leerToken(), esc(), fecha(), textoError() y $().
'use strict';
(() => {
  const D = CODIGOS_COMUNES_DATOS;
  const JUEGOS = [
    { juego: 'pop', moneda: { gemas: 'Perlas' }, propios: [{ clave: 'infinitos_probador', etiqueta: 'Corazones infinitos mientras esté encendido (probadores)',
      aviso: 'Al apagarlo se acaban los corazones infinitos de quien lo canjeó.' }] },
  ];
  let cfg = JUEGOS[0], L = [], ARTICULOS = [], chips = [];
  const MONEDAS = { oro: ['Oro', 1000000], gemas: ['Gemas', 100000] };

  function pintaCampos() {
    $('cc-monedas').innerHTML = Object.keys(cfg.moneda).map(m => `<label>${esc(cfg.moneda[m])} <input type="number" id="cc-${m}" min="0" max="${MONEDAS[m][1]}" step="1" placeholder="0"></label>`).join('');
    $('cc-propios').innerHTML = cfg.propios.map(p => `<label><input type="checkbox" data-propio="${esc(p.clave)}"> ${esc(p.etiqueta)}</label>`).join('');
  }
  function pintaChips() {
    $('cc-chips').innerHTML = chips.map((k, i) => `<button type="button" data-i="${i}" title="Quitar">${esc(k)} ×</button>`).join('');
  }
  function textoPremio(p) {
    return D.partesPremio(p, cfg).map(x => x.tipo === 'articulo' ? `<span class="codigo" style="font-size:13px">${esc(x.texto)}</span>` : `<span>${esc(x.texto)}</span>`).join('')
      + D.avisosDe(p, cfg).map(a => `<span class="meta">${esc(a)}</span>`).join('');
  }
  function pinta() {
    const hoy = Date.now();
    $('cc-lista').innerHTML = L.length ? L.map((c, i) => {
      const estado = D.estado(c, hoy), dia = D.diaDe(c.caduca);
      return `<article class="cuenta${estado === 'activo' ? '' : ' apagado'}"><div class="cab"><span class="codigo">${esc(c.codigo)}</span><span class="estado${estado === 'activo' ? '' : ' si'}">${estado}</span>
        <span class="puntos">${c.usos}${c.max_usos ? ' / ' + c.max_usos : ''} usos</span></div>
        <div class="cod-premio">${textoPremio(c.premio || {})}</div>
        <div class="meta">${dia ? 'Vale hasta el ' + esc(dia) + ' (incluido) · ' : 'No caduca · '}Creado ${esc(fecha(c.creado))}${c.creador ? ' por ' + esc(c.creador) : ''}${c.nota ? ' · ' + esc(c.nota) : ''}</div>
        <div class="filtros"><button type="button" data-editar="${i}">Editar</button><button type="button" class="${c.activo ? 'peligro' : ''}" data-activo="${i}">${c.activo ? 'Apagar' : 'Encender'}</button></div></article>`;
    }).join('') : '<div class="vacio"><b>Aún no hay códigos</b>Crea el primero con el formulario de arriba.</div>';
  }
  const aviso = t => { $('cc-aviso').textContent = t; };
  async function cargar(juego, nombre) {
    cfg = JUEGOS.find(j => j.juego === juego) || cfg;
    $('cc-ayuda').textContent = 'Qué es esto: Códigos regalo de ' + (nombre || cfg.juego);
    pintaCampos(); vaciar(); aviso('');
    try {
      const r = await rpc('gestion_codigos_juego', { p_token: leerToken(), p_juego: cfg.juego });
      L = r.codigos || []; ARTICULOS = r.articulos || [];
      $('cc-articulos').innerHTML = ARTICULOS.map(k => `<option value="${esc(k)}">`).join('');
      pinta();
    } catch (e) { L = []; pinta(); aviso(D.textoError(e, textoError)); }
  }
  function vaciar() {
    for (const id of ['cc-codigo', 'cc-max', 'cc-caduca', 'cc-nota', 'cc-articulo']) $(id).value = '';
    for (const m of Object.keys(cfg.moneda)) $('cc-' + m).value = '';
    document.querySelectorAll('#cc-propios input').forEach(i => { i.checked = false; });
    chips = []; pintaChips(); $('cc-codigo').readOnly = false;
  }
  function editar(c) {
    vaciar();
    $('cc-codigo').value = c.codigo; $('cc-codigo').readOnly = true;
    for (const m of Object.keys(cfg.moneda)) $('cc-' + m).value = c.premio[m] || '';
    document.querySelectorAll('#cc-propios input').forEach(i => { i.checked = !!c.premio[i.dataset.propio]; });
    $('cc-max').value = c.max_usos || ''; $('cc-nota').value = c.nota || ''; $('cc-caduca').value = D.diaDe(c.caduca);
    chips = (c.premio.articulos || []).slice(); pintaChips();
    $('cc-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function anadeArticulo() {
    const k = $('cc-articulo').value.trim(); if (!k) return;
    if (ARTICULOS.length && !ARTICULOS.includes(k)) { aviso('Ese artículo no está en la tienda: elígelo de la lista que sale al escribir.'); return; }
    if (!chips.includes(k)) chips.push(k);
    $('cc-articulo').value = ''; aviso(''); pintaChips();
  }
  function formulario() {
    const f = { articulos: chips, propios: {} };
    for (const m of Object.keys(cfg.moneda)) f[m] = $('cc-' + m).value;
    document.querySelectorAll('#cc-propios input').forEach(i => { f.propios[i.dataset.propio] = i.checked; });
    return f;
  }
  async function guardar(ev) {
    ev.preventDefault(); aviso('');
    if ($('cc-articulo').value.trim()) anadeArticulo();
    const cod = D.limpiar($('cc-codigo').value); $('cc-codigo').value = cod;
    const b = $('cc-guardar'); b.disabled = true;
    try {
      await rpc('gestion_codigo_poner', { p_token: leerToken(), p_juego: cfg.juego, p_codigo: cod, p_premio: D.armarPremio(formulario(), cfg), p_max_usos: parseInt($('cc-max').value, 10) || 0,
        p_caduca: D.caducaDe($('cc-caduca').value), p_nota: $('cc-nota').value });
      vaciar(); await cargar(cfg.juego);
    } catch (e) { aviso(D.textoError(e, textoError)); }
    finally { b.disabled = false; }
  }

  for (const j of JUEGOS) GESTION_NAV.seccion({ id: 'codigos', pan: 'pan-codigos-comunes', juego: j.juego, etiqueta: 'Códigos', orden: 2, cargar });
  $('cc-form').onsubmit = guardar;
  $('cc-limpiar').onclick = vaciar;
  $('cc-anadir').onclick = anadeArticulo;
  $('cc-articulo').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); anadeArticulo(); } };
  $('cc-codigo').oninput = () => { const v = D.limpiar($('cc-codigo').value); if (v !== $('cc-codigo').value) $('cc-codigo').value = v; };
  $('cc-chips').onclick = ev => { const b = ev.target.closest('button[data-i]'); if (!b) return; chips.splice(+b.dataset.i, 1); pintaChips(); };
  $('cc-lista').onclick = async ev => {
    const e = ev.target.closest('button[data-editar]'); if (e) { editar(L[+e.dataset.editar]); return; }
    const b = ev.target.closest('button[data-activo]'); if (!b) return;
    const c = L[+b.dataset.activo]; b.disabled = true; aviso('');
    try { await rpc('gestion_codigo_encender', { p_token: leerToken(), p_juego: cfg.juego, p_codigo: c.codigo, p_activo: !c.activo }); await cargar(cfg.juego); }
    catch (err) { aviso(D.textoError(err, textoError)); b.disabled = false; }
  };
})();
