// Fans Of · /gestion: la pestaña COLA. La cola de GitHub Actions de FansOf-dev con el tiempo estimado de cada trabajo, en tres vistas (lista, carriles por runner y resumen).
// La estimación usa la duración media de ejecución de cada workflow (los últimos 20 runs correctos, de que el job arranca en el runner a que acaba: sin la espera); «Generar recurso», la cadencia de
// la GPU de Yoshi por tipo de pedido (imagen, video, audio, 3d; ver cadencias()). Si un runner está apagado
// su cola no corre: se enseña como «+X al encender». Debajo, lo que habría costado generar con una API de pago los recursos de Generar recurso ya terminados, por tipo (imagen, canción, efecto, vídeo, 3D) y en euros.
// No usa el servidor: lee la API de GitHub desde el navegador con un token fino de solo lectura que cada admin pega una vez (queda en el localStorage de ese navegador). Gemelo del mod de Claude herramientas/cola-actions/ (docs/guia/herramientas/cola-actions.md).
// Al abrir enseña la última foto guardada (con su fecha) y refresca por detrás; «Releer todo» vuelve a leer GitHub entero y «Borrar lo guardado» empieza de cero.
// Con la sesión de /gestion comparte el historial por Supabase (gestion_cola_*, servidor/106-gestion-cola.sql) y, abajo, crea y revoca las claves del mod de Claude.
// Usa lo de gestion/index.html: esc() y $(); GESTION_NAV (nav.js), COLA_DATOS (cola-datos.js: qué se lee de GitHub y qué se guarda) y COLA_ALMACEN (cola-almacen.js: dónde, en IndexedDB).
'use strict';
(() => {
  const REPO = 'MicroBlizz/FansOf-dev', API = 'https://api.github.com/repos/' + REPO;
  const CLAVE = 'fansof.gestion.githubToken', LIM = 'fansof.gestion.cola.limite';
  const CADA = 5 * 60e3, ENFRIA = 30e3;
  const CAMBIO = 1, PRECIO_CLAUDE = 20;   // 1 € = 1 $; 20 USD por millón de tokens de salida de Claude Opus 5.5 (oct. 2026), para pasar el coste de cada recurso a tokens
  try { ['fansof.gestion.cola.duraciones', 'fansof.gestion.cola.precision'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* lo de antes de la cadencia (-2) y la casilla de precisión, ya quitada */ }
  let snap = null, vista = 'a', hasta = 0, cargando = false, ultimo = 0, confirmaBorrar = false;
  let pausa = null, ocupado = false, falloControl = '', sinMandos = false;   // mandos (cola-control.js): estado de la pausa de los runners de generar recursos
  let yoshi = { yoshi: null, fallo: '' };   // lo que Yoshi apunta en la base: también la pausa por GPU (cola-yoshi-estado.js)
  let variables = null, variablesFallo = '';   // variables de Actions (vista Configuración, cola-variables.js); null = sin leer
  let claves = null, claveNueva = '', revocando = null;   // claves del mod (vista Configuración)
  // Avance del refresco, para la barra de encima de «Refrescar»: llamadas a GitHub hechas frente a las previstas (el plan; cada parte se fija al saberse y hasta entonces vale la del refresco anterior).
  const PLAN = COLA_DATOS.K.plan;
  let avance = null;
  const pan = document.createElement('div'); pan.id = 'pan-cola'; pan.hidden = true;
  $('pan-config').parentNode.appendChild(pan);

  // Lo leído de GitHub va en IndexedDB (cola-almacen.js, ADR 241): en localStorage llenaba el sitio que comparten los juegos. Los ajustes (token, límite) siguen en localStorage.
  const almacen = COLA_ALMACEN.crea({ claves: COLA_DATOS.K, base: COLA_ALMACEN.deIndexedDB(window.indexedDB), local: window.localStorage });
  const { leer, guardar } = almacen;
  const leerAjuste = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (e) { return def; } };
  const guardarAjuste = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { $('cl-aviso').textContent = 'Este navegador no deja guardar el ajuste.'; } };
  const listo = almacen.abrir().then(() => {
    snap = leer(COLA_DATOS.K.foto, null);   // la última foto: se enseña al abrir, con su fecha, mientras se refresca
    if (snap) ultimo = snap.actualizado || 0;
  });
  const LIM_DEFECTO = 1250000;   // límite semanal de referencia por defecto, en tokens (la web no puede leer el de Claude); vaciar el campo lo quita
  const limite = () => Math.max(0, Number(leerAjuste(LIM, LIM_DEFECTO)) || 0);
  const token = () => { try { return localStorage.getItem(CLAVE) || ''; } catch (e) { return ''; } };
  // Botones de las variables de runner (cola-variables-mandos.js): rastro de cada cambio y formulario para pasar a GitHub.
  const mandosVar = COLA_VARIABLES_MANDOS.crear({ token, conMandos, pinta, variables: () => variables, fijaVariables: v => { variables = v; } });
  pan.oninput = mandosVar.escribe;
  const { fmt, hora, ktok, tam, fecha } = COLA_FORMATO;   // cola-formato.js
  const eur = usd => (usd / CAMBIO).toFixed(2).replace('.', ',') + ' €';

  // ----- datos -----
  function pintaAvance() {
    const el = $('cl-prog'); if (!el || !avance) return;
    const prev = Math.max(Object.values(avance.plan).reduce((a, b) => a + b, 0), avance.hechas + 1);
    const falta = avance.hechas ? (Date.now() - avance.desde) / 1000 / avance.hechas * (prev - avance.hechas) : null;
    el.querySelector('b').style.width = Math.min(100, Math.round(100 * avance.hechas / prev)) + '%';
    $('cl-prog-txt').textContent = avance.hechas + '/' + prev + (falta === null ? '' : ' · faltan ~' + fmt(Math.max(1, falta)));
  }
  const prever = (parte, n) => { if (avance) { avance.plan[parte] = n; pintaAvance(); } };
  const barraAvance = () => cargando ? `<span class="cl-prog-txt" id="cl-prog-txt">leyendo…</span><i class="cl-prog" id="cl-prog"><b></b></i>` : '';
  async function gh(ruta) {
    try { return await pedir(ruta); } finally { if (avance) { avance.hechas++; pintaAvance(); } }
  }
  async function pedir(ruta) {
    const r = await fetch(API + ruta, { headers: { Authorization: 'Bearer ' + token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
    if (!r.ok) throw new Error(ruta.split('?')[0] + ' → ' + r.status);
    return r.json();
  }
  // El historial compartido va con la sesión de /gestion (leerToken y rpc de index.html); cada llamada cuenta en la barra de avance.
  function servidor() {
    const t = leerToken(); if (!t) return null;
    const contar = async p => { try { return await p; } finally { if (avance) { avance.hechas++; pintaAvance(); } } };
    return { leer: d => contar(rpc('gestion_cola_leer', { p_token: t, p_desde: d })), guardar: (r, c) => contar(rpc('gestion_cola_guardar', { p_token: t, p_runs: r, p_carriles: c })), pedidos: () => contar(rpc('gestion_recurso_pedidos', { p_token: t, p_rama: null })) };
  }
  async function actualizar(todo) {
    const antes = leer(PLAN, {});
    avance = { hechas: 0, desde: Date.now(), plan: { fijas: 4, servidor: antes.servidor || 0, paginas: antes.paginas || 1, sueltos: antes.sueltos || 0, historial: antes.historial || 0, jobs: antes.jobs || 0, artefactos: antes.artefactos || 0, activos: antes.activos || 0 } };
    const r = await COLA_DATOS.actualizar({ gh, prever, leer, guardar, todo, servidor: servidor() });
    guardar(PLAN, avance.plan);
    return r;
  }

  // ----- cálculo y vistas -----
  function calcular(ahora) {
    const acum = {};
    return snap.trabajos.map(t => {
      const resta = t.media === null ? null : t.enCurso && t.arranque ? Math.max(5, t.media - Math.round((ahora - t.arranque) / 1000)) : t.media;
      acum[t.carril] = (acum[t.carril] || 0) + (resta || 0);
      const c = snap.carriles.find(x => x.id === t.carril);
      return { t, resta, apagado: !!c && c.encendido === false, acum: resta === null ? null : acum[t.carril] };
    });
  }
  const enPausa = () => COLA_SEMAFORO_VISTA.enPausa(COLA_SEMAFORO.pausaDe(pausa, yoshi.yoshi));   // '' sin pausa; «en pausa: Yoshi en uso» si es por la GPU
  const estado = f => f.apagado ? [enPausa() && f.t.carril === COLA_CONTROL.CARRIL ? enPausa() : f.t.enCurso ? 'pausada' : 'retenida', 'si'] : f.t.enCurso ? ['en curso', ''] : ['en cola', 'esp'];
  const eta = (f, ahora) => f.acum === null ? COLA_MEDIDA.sinMedia(f.t) : f.apagado ? '+' + fmt(f.acum) + ' al encender' : 'en ' + fmt(f.acum) + ' · ' + hora(ahora + f.acum * 1000);
  function vistaA(F, ahora) {
    if (!F.length) return '<div class="vacio"><b>La cola está vacía</b>No hay trabajos en curso ni esperando.</div>';
    return F.map(f => { const [txt, cls] = estado(f);
      return `<article class="cuenta"><div class="cab"><span class="estado ${cls}">${txt}</span><span class="codigo">${esc(f.t.nombre)}</span><span class="meta">${esc(COLA_LOTES.etiqueta(f.t) || f.t.flujo)} · ${esc(f.t.carril)} · ${esc(f.t.ref)}</span></div>
        <div class="meta">media ${f.t.media === null ? '—' : fmt(f.t.media)} · <b>${esc(eta(f, ahora))}</b> ${COLA_CONTROL.botonCancelar(f.t, ahora, ocupado, sinMandos)}</div></article>`; }).join('')
      + (snap.extra ? `<div class="meta">Y ${snap.extra} trabajos más en cola que no se calculan aquí.</div>` : '');
  }
  function vistaB(F, ahora) {
    return COLA_SEMAFORO_VISTA.deFoto(snap, F, pausa, ahora, { fmt, hora }, yoshi.yoshi) + snap.carriles.map(c => {
      const js = F.filter(f => f.t.carril === c.id), tot = js.reduce((a, f) => a + (f.resta || 0), 0), off = c.encendido === false;
      const bloques = js.length ? js.map(f => `<div class="cl-b${f.t.enCurso && !off ? ' run' : ''}" style="flex:${Math.max(1, f.resta || 1)} 1 ${f.t.enCurso ? 70 : 52}px" title="${esc(f.t.nombre)}">${esc(f.t.nombre)}<small>${f.resta === null ? '—' : fmt(f.resta)}</small></div>`).join('') : '<div class="cl-b"><small>libre</small></div>';
      return `<section class="cl-lane"><div class="cab"><b>${esc(c.etiqueta)}</b><span class="estado ${off ? 'si' : ''}">${off ? (enPausa() && c.id === COLA_CONTROL.CARRIL ? enPausa() : 'apagado') + ' · reloj detenido' : 'encendido'}</span><span class="meta">${fmt(tot)} de trabajo</span></div>
        <div class="cl-strip${off ? ' off' : ''}">${bloques}</div><div class="meta">${off ? 'al encender → +' + fmt(tot) : 'ahora → termina ' + hora(ahora + tot * 1000)}</div></section>`;
    }).join('');
  }
  // Resumen por workflow; «Generar recurso» con su acumulado y, debajo, el de cada tipo (imagen, vídeo…), que es como se mide (flujo «Generar recurso · video»).
  const NOMBRE_TIPO = { imagen: 'imagen', video: 'vídeo', audio: 'audio', '3d': '3D' };
  // Con lo que queda en la cola (n, seg) va lo ya terminado de cada tipo (hechos y su coste de referencia, usd). Canción y efecto son «audio»; lo que no tiene tipo, imagen.
  const TIPO_DE_ETIQUETA = { imagen: 'imagen', 'vídeo': 'video', 'canción': 'audio', 'efecto de sonido': 'audio', 'modelo 3D': '3d' };
  function agrupar(F, recursos) {
    const gs = {}, nuevo = (nombre, media) => ({ nombre, n: 0, seg: 0, media, off: false, hechos: 0, usd: 0 });
    const grupo = (wf, media) => gs[wf] || (gs[wf] = { ...nuevo(wf, media), tipos: {} });
    const tipo = (g, k, media) => g.tipos[k] || (g.tipos[k] = nuevo(NOMBRE_TIPO[k] || k, media));
    const suma = (x, f) => { x.n++; x.seg += f.resta || 0; x.off = x.off || f.apagado; };
    F.forEach(f => { const [wf, t] = f.t.flujo.split(' · '), g = grupo(wf, f.t.media), unidad = f.t.media !== null && f.t.variantes > 1 ? f.t.media / f.t.variantes : f.t.media; suma(g, f); if (t) suma(tipo(g, t, unidad), f); });   // «Cada uno» de un lote: por pieza
    recursos.forEach(r => { const g = grupo('Generar recurso', null), x = tipo(g, TIPO_DE_ETIQUETA[r.tipo] || 'imagen', null); g.hechos += r.n || 1; x.hechos += r.n || 1; g.usd += r.usd; x.usd += r.usd; });
    const orden = (a, b) => b.seg - a.seg || b.usd - a.usd;
    return Object.values(gs).map(g => ({ ...g, tipos: Object.values(g.tipos).sort(orden) })).sort(orden);
  }
  function vistaC(F, ahora) {
    const vivos = snap.carriles.filter(c => c.encendido !== false && !c.alojado);
    const fin = Math.max(0, ...vivos.map(c => F.filter(f => f.t.carril === c.id).reduce((a, f) => a + (f.resta || 0), 0)));
    const ret = F.filter(f => f.apagado), segRet = ret.reduce((a, f) => a + (f.resta || 0), 0);
    // Una tabla: en cola (cuántos, lo que falta y lo que tarda cada uno) y hecho (cuántos y su coste de referencia). «Generar recurso» va en negrita con sus tipos debajo.
    const grupos = agrupar(F, snap.recursos), lim = limite(), conSem = lim > 0 && snap.recursos.length > 0, hayHechos = snap.recursos.length > 0;
    const pct = usd => { const p = tok(usd) / lim * 100; return (p < 10 ? p.toFixed(1).replace('.', ',') : Math.round(p)) + ' %'; };
    const fila = (x, cls, media) => `<tr class="${cls}"><td>${esc(x.nombre)}</td><td>${x.n || ''}</td><td>${x.n ? fmt(x.seg) : ''}</td><td class="cl-suave">${media && x.n && x.media !== null ? fmt(x.media) : ''}</td>`
      + (hayHechos ? `<td>${x.hechos || ''}</td><td>${x.hechos ? eur(x.usd) : ''}</td>${conSem ? `<td>${x.hechos ? pct(x.usd) : ''}</td>` : ''}` : '') + '</tr>';
    const tabla = `<table class="tabla cl-res"><thead><tr><th></th><th>En cola</th><th>Falta</th><th>Cada uno</th>${hayHechos ? `<th>Hechos</th><th>Coste</th>${conSem ? '<th>Semanal</th>' : ''}` : ''}</tr></thead><tbody>`
      + grupos.map(g => g.tipos.length ? fila(g, 'cl-tot', false) + g.tipos.map(x => fila(x, 'cl-sub', true)).join('') : fila(g, '', true)).join('') + '</tbody></table>';
    return `<div class="caja"><div class="cl-gran">${fin ? 'La cola activa termina en ~' + fmt(fin) : 'Nada en marcha'}</div><div class="meta">${fin ? 'sobre las ' + hora(ahora + fin * 1000) + ' · sin contar espera' : 'los runners están apagados o la cola está vacía'}</div>`
      + (ret.length ? `<p class="aviso">${ret.length} trabajos retenidos (${fmt(segRet)} de ejecución). La estimación empieza a contar cuando el runner arranque.</p>` : '')
      + tabla + COLA_LOTES.linea(snap.lotes, fmt)
      + (hayHechos ? `<div class="meta">Coste: lo que habría costado con una API de pago (aprox.).${conSem ? '' : ' Para ver el % semanal, pon arriba el «Límite semanal de referencia (tokens)»: esta pestaña no puede leer tu límite de Claude.'}</div>` : '') + '</div>';
  }
  const tok = usd => Math.round(usd * 1e6 / PRECIO_CLAUDE);
  const sem = usd => { const lim = limite(), p = lim ? tok(usd) / lim * 100 : 0; return lim ? ' · ~' + (p < 10 ? p.toFixed(1) : Math.round(p)) + '% semanal' : ''; };
  function pieRecursos() {
    if (!snap.recursos.length) return '';
    const total = snap.recursos.reduce((a, r) => a + r.usd, 0);
    return `<div class="caja"><b>Recursos terminados · lo que habría costado generarlos con una API de pago (aprox.)</b>`
      + snap.recursos.slice(0, 5).map(r => `<div class="cl-fila cl-rec"><span>${esc(r.titulo)}${r.n > 1 ? ' ×' + r.n : ''}</span><span class="meta">${esc(r.tipo)} · ${r.bytes ? tam(r.bytes) : 'caducado'}</span><span class="meta">~${ktok(tok(r.usd))} tokens · ~${eur(r.usd)}${sem(r.usd)}</span></div>`).join('')
      + `<div class="meta">Total de ${COLA_LOTES.cuenta(snap.recursos)} recursos: ~${ktok(tok(total))} tokens · ~${eur(total)}${sem(total)}. Los tokens son los de salida de Claude que costarían lo mismo (${PRECIO_CLAUDE} $ el millón). Precios de referencia por tipo (arriba en cola.js, tabla de Gemini del 29-10-2026, sin verificar). El tipo sale del título de cada pedido. Los pedidos antiguos, sin tipo en el título, cuentan como imagen. No distingue texto de edición de imagen ni los tres vídeos. Claude no genera estos recursos: es una referencia, no un coste real.</div></div>`;
  }

  // ----- pantalla -----
  const estilo = document.createElement('style');
  estilo.textContent = COLA_ESTILO.css(COLA_CONFIG.css);
  document.head.appendChild(estilo);
  function pinta() {
    const t = token(), ahora = Date.now();
    const cab = `<details class="caja ayuda"><summary>Qué es esto: Cola de Actions</summary>Lo que espera y corre en GitHub Actions de FansOf-dev, con el tiempo que le queda según la media de cada workflow (sin contar la espera; Generar recurso, por tipo y con la cadencia de la GPU de Yoshi). Si un runner está apagado, su cola no corre. Se refresca solo cada 5 minutos mientras está abierta.</details>`;
    const clave = t ? '' : `<form class="caja" id="cl-clave"><label>Token de GitHub<input type="password" id="cl-tok" autocomplete="off" placeholder="github_pat_…"></label>
      <div class="meta">Se crea en GitHub › Settings › Developer settings › Fine-grained tokens: solo el repo ${REPO}, permisos <b>Actions</b> y <b>Variables</b> en lectura y escritura (para pausar los runners y reiniciar ejecuciones fallidas) y <b>Administration</b> en solo lectura (para saber si yoshi está encendido). Queda en este navegador y no sale de aquí hacia ningún sitio salvo api.github.com.</div>
      <div class="accion"><button type="submit" class="fuerte">Guardar token</button></div></form>`;
    let cuerpo = '', F = [];
    if (t && snap) {
      F = calcular(ahora);
      cuerpo = `<div class="cl-bar">` + [['a', 'A · Lista'], ['b', 'B · Carriles'], ['c', 'C · Resumen'], ...COLA_CONTROL.pestanas(snap), ['cfg', 'Configuración']].map(([v, n]) => `<button type="button" data-v="${v}" class="${vista === v ? 'on' : ''}">${n}</button>`).join('')
        + `<span class="cl-refr">${barraAvance()}<button type="button" id="cl-ref">Refrescar</button></span></div>`
        + (snap.aviso ? `<p class="aviso">${esc(snap.aviso)}</p>` : '') + COLA_FORMATO.artefactos(snap.artefactos) + COLA_FORMATO.repo(snap.repoKb)
        + (vista === 'cfg' ? '' : COLA_CONTROL.htmlPausa({ pausa, ocupado, esc, fallo: falloControl, sinMandos }) + COLA_YOSHI_ESTADO.html(yoshi.yoshi, yoshi.fallo, ahora, { fmt }, esc))
        + (vista === 'cfg' ? COLA_CONFIG.html({ pide: mandosVar.pide(), variables, variablesFallo, ocupado, sinMandos, limite: limite(), snap, claves, claveNueva, revocando, confirmaBorrar, fecha }) : (vista === 'f' || vista === 'x' ? COLA_CONTROL.htmlLista(vista, snap, { ocupado, fecha, esc, sinMandos }) : '<div class="lista">' + (vista === 'a' ? vistaA(F, ahora) : vista === 'b' ? vistaB(F, ahora) : vistaC(F, ahora)) + '</div>' + pieRecursos())
        + `<div class="meta">Datos de <b>${fecha(snap.actualizado)}</b> (hace ${fmt(Math.max(0, (ahora - snap.actualizado) / 1000))})${cargando ? ' · leyendo GitHub…' : ''}${snap.pendientes > 0 ? ' · calculando medias (' + snap.pendientes + ' pendientes)' : ''}`
        + `${snap.guardados ? ' · ' + snap.guardados + ' runs terminados guardados' + (snap.historialCompleto ? '' : ' (bajando el historial)') : ''}${snap.compartido ? ' · historial compartido' : ''}</div>`);
    } else if (t) cuerpo = `<div class="vacio"><b>${cargando ? 'Leyendo la cola…' : 'Sin datos todavía'}</b>${cargando ? `<span class="cl-refr">${barraAvance()}</span>` : ''}<div class="cl-bar"><button type="button" id="cl-olvida">Olvidar token</button></div></div>`;
    pan.innerHTML = cab + clave + `<div class="aviso" id="cl-aviso" role="alert"></div>` + cuerpo;
    COLA_SEMAFORO_PASTILLA.pinta(t ? snap : null, F, pausa, ahora, { fmt, hora }, irB, yoshi.yoshi);   // la pastilla de Yoshi de la cabecera
    pintaAvance();
  }
  // Claves para el mod de Claude (vista Configuración, cola-config.js): el mod no tiene sesión de /gestion (caduca a las 8 h), así que usa una clave larga que se crea aquí.
  async function cargarClaves() {
    try { claves = await rpc('gestion_cola_claves', { p_token: leerToken() }); } catch (e) { claves = []; $('cl-aviso').textContent = 'No pude leer las claves: ' + e.message; }
    pinta();
  }
  async function cargarVariables() {
    try { variables = await COLA_CONTROL.leerVariables(fetch, token()); variablesFallo = ''; }
    catch (e) { variables = null; variablesFallo = 'No pude leer las variables: ' + e.message + '.' + permiso(e); }
    pinta();
  }
  // Mandos: pausa de los runners de generar recursos y reinicio de ejecuciones fallidas (cola-control.js). El token necesita Variables y Actions con escritura.
  const permiso = e => /→ (401|403)/.test(e.message) ? ' El token no tiene el permiso necesario (Variables y Actions, lectura y escritura).' : '';
  async function leerEstadoPausa() {
    yoshi = await COLA_YOSHI_ESTADO.leer(rpc, leerToken(), Date.now());   // la pausa por GPU solo la sabe la base
    try { pausa = await COLA_CONTROL.leerPausa(fetch, token()); falloControl = ''; sinMandos = false; }
    catch (e) {
      pausa = null;
      // 401/403: el token es de solo lectura (sin Variables): no es un error, el panel se usa para mirar y se ocultan los botones que mandan (pausa, reiniciar, cancelar)
      if (/→ (401|403)/.test(e.message)) { sinMandos = true; falloControl = ''; } else falloControl = 'No pude leer la pausa: ' + e.message + '.';
    }
  }
  async function conMandos(accion, texto) {
    if (ocupado || cargando) { $('cl-aviso').textContent = 'Espera a que acabe lo que se está haciendo.'; return; }
    ocupado = true; falloControl = ''; pinta();
    let fallo = '';
    try { fallo = (await accion()) || ''; } catch (e) { fallo = texto + ': ' + e.message + '.' + permiso(e); }
    ocupado = false; await leerEstadoPausa(); if (fallo) falloControl = fallo; pinta();
  }
  async function cargar(fuerza, todo) {
    await listo;   // lo guardado tiene que estar cargado antes de pintar o de refrescar sobre ello
    if (!token() || cargando) { pinta(); return; }
    if (!fuerza && snap && Date.now() - ultimo < CADA) { if (pausa === null) await leerEstadoPausa(); pinta(); return; }   // la foto guardada no trae la pausa
    cargando = true; pinta();
    let fallo = null;
    try { snap = await actualizar(!!todo); ultimo = Date.now(); } catch (e) { fallo = e; }
    await leerEstadoPausa();
    cargando = false; avance = null; pinta();
    if (fallo) $('cl-aviso').textContent = /→ (401|403|404)/.test(fallo.message) ? 'GitHub no acepta el token (' + fallo.message + '). Revisa que no haya caducado y que sea de este repo.' : 'No pude leer GitHub: ' + fallo.message;
  }
  pan.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.v) { vista = b.dataset.v; pinta(); if (vista === 'cfg') { if (claves === null) cargarClaves(); cargarVariables(); } }
    else if (b.dataset.copia) { navigator.clipboard.writeText(b.dataset.copia).then(() => { b.textContent = 'Copiado'; }, () => { $('cl-aviso').textContent = 'No pude copiar: selecciónalo y cópialo a mano.'; }); }
    else if (b.id === 'cl-olvida') { try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } snap = null; pinta(); }
    else if (b.id === 'cl-pausa') conMandos(() => COLA_CONTROL.fijarPausa(fetch, token(), pausa !== true), 'No pude cambiar la pausa');
    else if (b.dataset.var) mandosVar.cambia(b.dataset.var, b.dataset.valor);
    else if (b.dataset.pasa) mandosVar.pasa();
    else if (b.dataset.pasaNo) mandosVar.cancela();
    else if (b.dataset.cancela) conMandos(async () => { await COLA_CONTROL.cancelar(fetch, token(), b.dataset.cancela); ultimo = 0; await cargar(true); }, 'No pude cancelar');
    else if (b.dataset.reinicia) conMandos(async () => { await COLA_CONTROL.reiniciar(fetch, token(), b.dataset.reinicia); ultimo = 0; await cargar(true); }, 'No pude reiniciar');
    else if (b.id === 'cl-reinicia-todas') conMandos(async () => { const r = await COLA_CONTROL.reiniciarTodas(fetch, token(), vista === 'x' ? snap.caducadas : snap.fallidas); ultimo = 0; await cargar(true); return r.mensaje; }, 'No pude reiniciar todas');
    else if (b.id === 'cl-ref' || b.id === 'cl-todo') {
      const falta = Math.ceil((hasta - Date.now()) / 1000);
      if (falta > 0) { $('cl-aviso').textContent = 'Espera ' + falta + ' s para volver a refrescar.'; return; }
      hasta = Date.now() + ENFRIA; cargar(true, b.id === 'cl-todo');
    }
    else if (b.dataset.revoca) {
      const id = Number(b.dataset.revoca);
      if (revocando !== id) { revocando = id; pinta(); return; }
      revocando = null;
      rpc('gestion_cola_clave_revocar', { p_token: leerToken(), p_id: id }).then(cargarClaves, e => { $('cl-aviso').textContent = 'No pude revocar la clave: ' + e.message; });
    }
    else if (b.id === 'cl-borra' || b.id === 'cl-borra-no') { confirmaBorrar = b.id === 'cl-borra'; pinta(); }
    else if (b.id === 'cl-borra-si') { confirmaBorrar = false; if (cargando) return; almacen.borrar(); snap = null; ultimo = 0; cargar(true); }
  };
  pan.onchange = ev => {
    if (ev.target.id === 'cl-lim') { guardarAjuste(LIM, Number(ev.target.value) || 0); pinta(); }
  };
  pan.onsubmit = ev => {
    ev.preventDefault();
    if (ev.target.id === 'cl-clave-nueva') {
      const n = $('cl-clave-nombre').value.trim(); if (!n) return;
      rpc('gestion_cola_clave_crear', { p_token: leerToken(), p_nombre: n }).then(k => { claveNueva = k; cargarClaves(); }, e => { $('cl-aviso').textContent = 'No pude crear la clave: ' + e.message; });
      return;
    }
    const v = $('cl-tok').value.trim(); if (!v) return;
    try { localStorage.setItem(CLAVE, v); } catch (e) { $('cl-aviso').textContent = 'Este navegador no deja guardar el token.'; return; }
    cargar(true);
  };
  const irB = () => { vista = 'b'; GESTION_NAV.ir('global', 'cola'); };
  document.addEventListener('gestion-abierta', () => cargar(false));   // al entrar se refresca por detrás, para la pastilla
  if (!$('vista-panel').hidden) cargar(false);   // por si la sesión se abrió antes de cargar este archivo
  // con la Cola cerrada (solo la pastilla) se refresca cada 15 min en vez de cada 5
  setInterval(() => { if (!$('vista-panel').hidden && !document.hidden && token()) { if (Date.now() - ultimo >= (pan.hidden ? 3 : 1) * CADA) cargar(true); else if (snap) pinta(); } }, ENFRIA);
  GESTION_NAV.seccion({ id: 'cola', pan: 'pan-cola', etiqueta: 'Cola', orden: 7, cargar: () => cargar(false) });
})();
