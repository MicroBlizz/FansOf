// Fans Of · /gestion: la pestaña CONFIG, en dos bloques. «Grifos»: interruptores PERMANENTES (filas 'grifo:<nombre>' de config_servidor), por juego y plataforma, con su botón ABIERTO/CERRADO. «Valores»: el resto de la configuración (hoy, las monedas), cuyo JSON se edita.
// Un grifo es permanente; un flag es de vida corta y vive en la pestaña Flags. Aquí solo se CAMBIA lo que ya existe; crear una clave o un grifo nuevo es cosa de desarrollo (ADR 359).
// Datos: gestion_config(token), gestion_config_poner(token, clave, juego, valor[, plataforma]) y gestion_grifo_poner(token, nombre, juego, plataforma, abierto), servidor/70 y 275-config-grifos.sql. Sin el 275 la fila no trae plataforma: vale '*'.
// Usa lo de gestion/index.html: rpc(), leerToken(), esc(), textoError() y $().
'use strict';
(() => {
  let L = [];   // filas de config_servidor, con plataforma ('*' si el servidor aún no la devuelve)
  const PLATAFORMAS = ['*', 'alfa', 'web', 'android'];
  const NOMBRE_PLAT = { '*': 'todas las plataformas', alfa: 'alfa', web: 'web', android: 'android' };
  const sinFuncion = e => /does not exist|PGRST202|404/.test(String(e.message));
  const juegoTxt = j => (j === '*' ? 'todos los juegos' : j);
  const esGrifo = c => String(c.clave).startsWith('grifo:');
  // agrupa las filas grifo:* por nombre: [{ nombre, filas: [{ i, juego, plataforma, abierto }] }]
  function agrupaGrifos(filas) {
    const m = new Map();
    filas.forEach((c, i) => {
      if (!esGrifo(c)) return;
      const nombre = c.clave.slice(6);
      if (!m.has(nombre)) m.set(nombre, { nombre, filas: [] });
      m.get(nombre).filas.push({ i, juego: c.juego, plataforma: c.plataforma || '*', abierto: !!(c.valor && c.valor.abierto) });
    });
    return [...m.values()];
  }
  const boton = (g, f) => `<button type="button" class="plat ${f.abierto ? 'abierto' : 'cerrado'}" data-grifo="${esc(g.nombre)}" data-juego="${esc(f.juego)}" data-plat="${esc(f.plataforma)}" data-abre="${f.abierto ? 0 : 1}" title="${f.abierto ? 'Abierto (pulsa para cerrar)' : 'Cerrado (pulsa para abrir)'}"><span>${esc(juegoTxt(f.juego))} · ${esc(NOMBRE_PLAT[f.plataforma] || f.plataforma)}<b>${f.abierto ? 'ABIERTO' : 'CERRADO'}</b></span></button>`;
  function otraPlataforma(g, n) {
    const juegos = [...new Set(g.filas.map(f => f.juego))];
    return `<div class="accion"><span class="meta">Abrir o cerrar en otra plataforma:</span>
      <select id="cf-oj-${n}" aria-label="Juego de ${esc(g.nombre)}">${juegos.map(j => `<option value="${esc(j)}">${esc(juegoTxt(j))}</option>`).join('')}</select>
      <select id="cf-op-${n}" aria-label="Plataforma de ${esc(g.nombre)}">${PLATAFORMAS.map(p => `<option value="${p}">${esc(NOMBRE_PLAT[p])}</option>`).join('')}</select>
      <button type="button" data-otra="${n}" data-abre="1">Abrir</button><button type="button" data-otra="${n}" data-abre="0">Cerrar</button></div>`;
  }
  function pintaGrifos(grifos) {
    if (!grifos.length) return '<div class="vacio"><b>No hay grifos en el servidor</b>Los crea desarrollo.</div>';
    return grifos.map((g, n) => `<article class="cuenta"><div class="cab"><span class="codigo">${esc(g.nombre)}</span></div>
      <div class="accion">${g.filas.map(f => boton(g, f)).join('')}</div>${otraPlataforma(g, n)}</article>`).join('');
  }
  function pintaValor(c, i) {
    const json = JSON.stringify(c.valor, null, 2);
    return `<article class="cuenta"><div class="cab"><span class="codigo">${esc(c.clave)}</span><span class="estado">${esc(juegoTxt(c.juego))}</span><span class="estado">${esc(NOMBRE_PLAT[c.plataforma || '*'] || c.plataforma)}</span></div>
      <textarea id="cf-v-${i}" rows="${Math.max(2, Math.min(14, json.split('\n').length))}" spellcheck="false" aria-label="Valor de ${esc(c.clave)} (${esc(c.juego)})" style="width:100%;font-family:monospace">${esc(json)}</textarea>
      <div class="accion"><button type="button" class="fuerte" data-i="${i}">Guardar</button><span class="meta" id="cf-m-${i}"></span></div></article>`;
  }
  function pinta() {
    const valores = L.map((c, i) => [c, i]).filter(([c]) => !esGrifo(c));
    $('cf-lista').innerHTML = '<p class="meta">Grifo = interruptor permanente (abierto o cerrado, por juego y plataforma). Flag = vida corta, para probar algo nuevo: está en la pestaña Flags.</p>'
      + '<h3>Grifos</h3>' + pintaGrifos(agrupaGrifos(L))
      + '<h3>Valores</h3>' + (valores.length ? valores.map(([c, i]) => pintaValor(c, i)).join('')
        : '<div class="vacio"><b>No hay valores en el servidor</b>Los crea desarrollo cuando una función necesita valores que se puedan cambiar sin desplegar.</div>');
  }
  async function cargar() {
    $('cf-aviso').textContent = '';
    try { L = ((await rpc('gestion_config', { p_token: leerToken() })).config || []).map(c => ({ ...c, plataforma: c.plataforma || '*' })); pinta(); }
    catch (e) { $('cf-aviso').textContent = sinFuncion(e) ? 'La configuración aún no está en el panel (servidor/70-config-y-flags-por-plataforma.sql).' : textoError(e); }
  }
  GESTION_NAV.seccion({ id: 'config', pan: 'pan-config', etiqueta: 'Config', orden: 6, cargar });
  const errorGrifo = e => /grifo_no_existe/.test(String(e.message)) ? 'Ese grifo ya no existe: lo habrá borrado desarrollo.'
    : /plataforma_no_vale/.test(String(e.message)) ? 'El servidor no admite esa plataforma.'
    : sinFuncion(e) ? 'Los grifos aún no están activados en el servidor (servidor/275-config-grifos.sql).' : textoError(e);
  async function ponGrifo(b, nombre, juego, plataforma, abierto) {
    $('cf-aviso').textContent = ''; b.disabled = true;
    try { await rpc('gestion_grifo_poner', { p_token: leerToken(), p_nombre: nombre, p_juego: juego, p_plataforma: plataforma, p_abierto: abierto }); await cargar(); }
    catch (e) { $('cf-aviso').textContent = errorGrifo(e); }
    b.disabled = false;
  }
  async function guardaValor(b) {
    const i = +b.dataset.i, c = L[i]; $('cf-aviso').textContent = '';
    let valor; try { valor = JSON.parse($('cf-v-' + i).value); } catch (e) { $('cf-aviso').textContent = 'Eso no es un JSON válido: ' + e.message; return; }
    b.disabled = true;
    const args = { p_token: leerToken(), p_clave: c.clave, p_juego: c.juego, p_valor: valor };
    if (c.plataforma !== '*') args.p_plataforma = c.plataforma;   // con '*' se manda la firma de siempre: sirve antes y después del 275
    try { await rpc('gestion_config_poner', args); c.valor = valor; $('cf-m-' + i).textContent = 'Guardado. Los juegos lo leen al arrancar y cada 5 minutos.'; }
    catch (e) { $('cf-aviso').textContent = /config_no_existe/.test(String(e.message)) ? 'Esa configuración ya no existe: la habrá borrado desarrollo.' : sinFuncion(e) ? 'Guardar aún no está activado en el servidor (servidor/70-config-y-flags-por-plataforma.sql).' : textoError(e); }
    b.disabled = false;
  }
  $('cf-lista').onclick = async ev => {
    const t = ev.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.grifo) return ponGrifo(t, d.grifo, d.juego, d.plat, d.abre === '1');
    if (d.otra !== undefined) return ponGrifo(t, agrupaGrifos(L)[+d.otra].nombre, $('cf-oj-' + d.otra).value, $('cf-op-' + d.otra).value, d.abre === '1');
    if (d.i !== undefined) return guardaValor(t);
  };
})();
