// Fans Of · /gestion, pestaña RECURSOS (grupo Tablero): revisar desde el móvil lo que genera Yoshi y marcarlo por etapas (propuestas → modelo 3D → lonchas).
// Una rama por tarea (ADR 438): al abrir solo pide la lista de ramas (una llamada, guardada 5 minutos) y se baja `salida/` de la rama que se elija, con el token de GitHub de la pestaña Cola
// (Contents en solo lectura: recursos-github.js; de dónde sale cada cosa y sus cachés, recursos-fuente.js y recursos-cache.js; el selector, recursos-selector.js), agrupa por juego (y filtra por la tarea del nombre de las salidas) con las
// reglas de recursos-datos.js y abre cada encargo con sus salidas en paneles, con los visores y mandos comunes
// (recursos/: visor-lonchas.html, visor-glb.html, mandos-comunes.js, miniaturas.js); zoom y pantalla completa, recursos-ampliar.js. Las marcas (Sirve, En el aire, No sirve, Relanzar y nota) van a Supabase
// con la sesión de /gestion (gestion_recurso_marcar y gestion_recurso_encargos; recursos-marcas.js). No lanza la siguiente etapa: eso irá con un workflow.
// Enlace directo (tarea #338, ADR 211): la dirección lleva la rama (&rrama=), el juego (&rjuego=) y cada salida abierta para comparar (&ver=, una por salida); un enlace así
// elige esa rama y ese juego y abre esas salidas en cuanto se ha leído la rama. «En main»: lo que ya está en main (la lista del registro de la base, recursos-registro.js) lleva su etiqueta; el registro también da «N archivos · X MB» junto a cada rama.
// Las reglas de la lista (estado, resumen y filtros) están en recursos-lista.js; las de las fechas (orden, tramos Hoy/Ayer… y fecha en palabras), en recursos-fechas.js (tarea 388).
// Usa lo de gestion/index.html: $(), esc(), rpc() y leerToken(); GESTION_NAV (nav.js) y GESTION_ENLACE (enlace.js). Guía: docs/guia/herramientas/galeria.md
'use strict';
(() => {
  const D = RECURSOS_DATOS, M = RECURSOS_MARCAS, G = RECURSOS_GITHUB, L = RECURSOS_ENLACE, LISTA = RECURSOS_LISTA, F = RECURSOS_FECHAS, R = RECURSOS_RAMAS, SEL = RECURSOS_SELECTOR, REG = RECURSOS_REGISTRO;
  const TOKEN = 'fansof.gestion.githubToken', PENDIENTES = 'fansof.gestion.recursos.pendientes', JUEGO = 'fansof.gestion.recursos.juego';
  const ORDEN = 'fansof.gestion.recursos.orden', FECHAS = 'fansof.gestion.recursos.fechas.';   // + el juego
  const POR_PAGINA = 24, VISORES = 'recursos/';
  const BOTONES = ['valido', 'pendiente', 'invalido', 'relanzar'];
  const e = { rama: '', ramas: [], arbol: null, enMain: null, registro: null, marcasTodas: null, juego: '', fichas: [], rutas: [], shas: new Map(), guardadas: {}, pendientes: {}, vistos: POR_PAGINA, abiertos: [], paneles: new Map(), urls: new Map(), leidas: new Map(), cargando: false, aviso: '', fechas: {}, fechando: null, vuelta: 0 };
  const pan = document.createElement('div'); pan.id = 'pan-recursos'; pan.hidden = true;
  $('pan-config').parentNode.appendChild(pan);

  const lee = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (err) { return def; } };
  const apunta = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (err) { /* sin almacenamiento: las pendientes viven hasta recargar */ } };
  const token = () => { try { return localStorage.getItem(TOKEN) || ''; } catch (err) { return ''; } };
  const nodo = (tag, clase, texto) => { const n = document.createElement(tag); if (clase) n.className = clase; if (texto != null) n.textContent = texto; return n; };
  // de dónde sale lo que se lee: GitHub y sus cachés (lista de ramas 5 min en la sesión, árbol por sha en el navegador, archivos por sha en la Cache API)
  const almacen = f => { try { return f(); } catch (err) { return null; } };   // sin sessionStorage (o bloqueado): sin esa caché
  const fuente = RECURSOS_FUENTE.crea({ f: (...a) => fetch(...a), token, G, C: RECURSOS_CACHE.crea({ sesion: almacen(() => sessionStorage), local: almacen(() => localStorage), caches: typeof caches === 'undefined' ? null : caches, ahora: Date.now }) });
  const registro = REG.crea({ rpc: (...a) => rpc(...a), token: () => leerToken() });   // lo que dice la base (en main y el tamaño de cada rama); sin él, se sigue con GitHub
  e.pendientes = lee(PENDIENTES, {});
  // Lo que pide el enlace directo, hasta que se abre (después de leer la rama); su juego manda sobre el último elegido
  let deEnlace = L.pedido(GESTION_ENLACE.lee(location.search));
  if (deEnlace && deEnlace.juego) e.juego = deEnlace.juego;
  if (deEnlace && deEnlace.rama) e.rama = deEnlace.rama;
  const marcas = () => M.mezcla(e.guardadas, e.pendientes);

  // ---- la red: el envío y la lectura de las marcas, y los archivos de la rama como direcciones blob: (cada sha se pide una vez)
  const enviar = (salida, m) => rpc('gestion_recurso_marcar', M.argumentos(leerToken(), salida, m, D.marcas(salida).run));   // el run, del nombre de la salida
  const lector = async juego => (await rpc('gestion_recurso_encargos', { p_token: leerToken(), p_juego: juego === D.TODOS ? null : juego })).filas;   // con «Todos», las de todos los juegos
  function url(ruta) {
    const sha = e.shas.get(ruta);
    if (!sha) return Promise.reject(new Error('no está en la rama: ' + ruta));
    if (!e.urls.has(sha)) e.urls.set(sha, fuente.blob(sha, D.mime(ruta)).then(b => URL.createObjectURL(b)));
    return e.urls.get(sha);
  }
  const fallo = err => (err && err.consejo) || 'No pude leer GitHub: ' + ((err && err.message) || err);

  // ---- cargar: la lista de ramas (una llamada) y, de la rama elegida, la raíz de salida/ (una vez por sha), las subcarpetas del juego, sus encargos y sus marcas
  const carpetasQuiero = carpetas => (e.juego === D.TODOS ? carpetas.filter(c => D.juegoDe(`salida/${c.nombre}/x`)) : G.carpetasDe(carpetas, e.juego));   // con «Todos», las que son de algún juego
  async function cadenas(rutas) {
    const leidas = {};
    await Promise.all(rutas.filter(r => D.esCadena(r) && (e.juego === D.TODOS || D.esDelJuego(r, e.juego))).map(async r => {
      const sha = e.shas.get(r);   // una cadena no cambia con el mismo sha: se lee una vez
      try { if (!e.leidas.has(sha)) e.leidas.set(sha, await fuente.json(sha)); leidas[r] = e.leidas.get(sha); } catch (err) { leidas[r] = null; }   // sale con su error en la ficha
    }));
    return leidas;
  }
  function eligeJuego() {
    const raiz = e.arbol.raiz, juegos = D.juegos(raiz.archivos.map(a => a.ruta).concat(raiz.carpetas.map(c => `salida/${c.nombre}/x`)));
    const quiero = e.juego || lee(JUEGO, '');
    e.juego = (quiero === D.TODOS && juegos.length) || juegos.some(j => j.id === quiero) ? quiero : (juegos[0] || {}).id || '';
    return juegos;
  }
  // La rama elegida: su árbol (el guardado si su sha no cambió), el juego, los archivos del juego y las marcas. Devuelve las salidas sin fecha
  async function cargaRama() {
    e.arbol = await fuente.arbol(e.rama, fuente.shaDe(e.rama));
    e.listaJuegos = eligeJuego();
    const archivos = await fuente.archivos(e.rama, e.arbol, carpetasQuiero);
    e.shas = new Map(archivos.map(a => [a.ruta, a.sha])); e.rutas = archivos.map(a => a.ruta);
    e.fichas = D.inventarioDe(e.rutas, e.juego, await cadenas(e.rutas));
    const l = await M.leer(e.juego, lector), avisos = [];
    e.guardadas = l.guardadas;
    if (l.error) avisos.push('No pude leer las marcas guardadas (' + (l.motivo || l.error) + '): se ven solo las de este navegador.');
    if (e.arbol.raiz.cortada) avisos.push('GitHub ha cortado la lista de salida/: puede faltar algo.');
    e.aviso = avisos.join(' ');
    abreDelEnlace();
    const recuerdo = Object.assign({}, ...Object.keys(F.porJuego(e.fichas)).map(j => lee(FECHAS + j, {})));   // con «Todos», lo de cada juego
    return F.deRecuerdo(recuerdo, e.fichas.flatMap(F.rutasDe).filter(x => e.shas.has(x)), e.shas);
  }
  function sinRama() { e.arbol = null; e.listaJuegos = []; e.fichas = []; e.rutas = []; e.shas = new Map(); e.fechas = {}; }
  async function cargar(forzar) {
    if (e.cargando) { e.otraVez = true; e.forzarOtraVez = e.forzarOtraVez || !!forzar; return null; }   // se cambió de rama o de juego mientras se leía: se vuelve a leer al acabar
    if (!token()) return pinta();
    e.cargando = true; e.otraVez = false; e.aviso = ''; e.vuelta++; e.fechando = null; pinta();   // una vuelta nueva deja sin efecto las fechas que aún lleguen de la anterior
    let faltan = [];
    const delRegistro = registro.leer(forzar);   // en paralelo con GitHub; nunca falla (sin registro es null)
    try {
      e.ramas = await fuente.ramas(forzar);
      if (e.rama && !e.ramas.some(r => r.nombre === e.rama)) { e.aviso = `La rama ${e.rama} ya no existe (quizá se descartó).`; e.rama = ''; deEnlace = null; }
      if (e.rama) { const r = await cargaRama(); e.fechas = r.fechas; faltan = r.faltan; } else sinRama();
    } catch (err) { e.aviso = fallo(err); }
    e.registro = await delRegistro; e.enMain = e.registro && e.registro.enMain;
    e.cargando = false;
    const forzarOtra = e.forzarOtraVez; e.forzarOtraVez = false;
    if (e.otraVez) return cargar(forzarOtra);
    if (faltan.length) e.fechando = { hechas: 0, total: faltan.length };
    pinta();
    cargaMarcasTodas();
    return faltan.length ? ponFechas(faltan, e.vuelta) : null;
  }
  // Las marcas de todos los juegos, una vez, para los recuentos del selector (solo si hay alguna rama con el árbol ya en caché; no es una llamada a GitHub)
  async function cargaMarcasTodas() {
    if (e.marcasTodas || !e.ramas.some(r => fuente.conocido(r.nombre, r.sha))) return;
    e.marcasTodas = (await M.leer(D.TODOS, lector)).guardadas;
    pintaRamas();
  }

  // ---- las fechas (tarea 388, recursos-fechas.js): lo recordado en este navegador (una entrada por juego) sale al momento; lo que falta se pide a GitHub
  // por lotes después de cargar, con la lista ya a la vista y sin bloquear cambiar de juego ni Actualizar (la vuelta nueva para los lotes que faltan)
  async function ponFechas(faltan, vuelta) {
    const deCada = F.porJuego(e.fichas), shas = e.shas, rama = e.rama, sigue = () => vuelta === e.vuelta;
    const r = await G.fechas(fetch, token(), faltan, (hechas, total) => { if (sigue()) { e.fechando = { hechas, total }; pintaCuenta(); } }, sigue, rama);
    // lo leído se recuerda, cada juego en lo suyo, aunque ya se mire otro
    for (const [j, rutas] of Object.entries(deCada)) apunta(FECHAS + j, F.recuerda(lee(FECHAS + j, {}), F.soloDe(r.fechas, rutas), shas));
    if (!sigue()) return;
    Object.assign(e.fechas, r.fechas); e.fechando = null;
    if (r.error) e.aviso = [e.aviso, 'No pude leer todas las fechas (' + r.error.message + '): lo que no la tiene va al final.'].filter(Boolean).join(' ');
    pinta();
  }

  // ---- el enlace directo (recursos-enlace.js): abre lo que pide una sola vez, ya leída la rama; la dirección dice el juego y lo abierto
  function abreDelEnlace() {
    if (!deEnlace) return;
    e.abiertos = L.abre(deEnlace, e.juego, e.fichas, e.abiertos, salidasDe);
    deEnlace = null;
    pintaPaneles();
  }
  const enlace = () => L.parametros(deEnlace, e.juego, e.abiertos, e.rama);

  // ---- la lista
  // (las reglas, en recursos-lista.js)
  const salidasDe = LISTA.salidasDe;
  const estadoFicha = f => LISTA.estado(f, marcas());
  const resumen = f => LISTA.resumen(f, marcas());
  // la vista previa se pide al verse (cada archivo es una llamada a GitHub)
  const mira = 'IntersectionObserver' in window ? new IntersectionObserver(ents => ents.forEach(x => { if (x.isIntersecting) { mira.unobserve(x.target); x.target.carga(); } }), { rootMargin: '200px' }) : null;
  function vista(f) {
    const v = nodo('div', 'rec-vista'), ruta = f.miniatura || f.ruta;
    v.carga = () => {
      if (f.tipo === 'lonchas') return Promise.all([url(f.ruta), url(f.json)]).then(([png, json]) => v.prepend(MINIATURAS.lonchas(png, json))).catch(err => { v.title = fallo(err); });
      if (D.tipo(ruta) !== 'imagen') return null;
      return url(ruta).then(u => { const i = new Image(); i.src = u; i.alt = f.nombre; v.prepend(i); }).catch(err => { v.title = fallo(err); });
    };
    if (f.tipo !== 'lonchas' && D.tipo(ruta) !== 'imagen') v.append(nodo('span', 'rec-icono', f.tipo === '3d' ? '3D' : f.tipo.toUpperCase()));
    if (mira) mira.observe(v); else v.carga();
    if (f.etapa) v.append(nodo('span', 'rec-sello', f.etapa + (f.salidas ? ' · ' + f.salidas.length : '')));
    return v;
  }
  // la ficha: la vista, el nombre, su fecha («hoy 08:39»), su marca y de qué tarea es; lo de hoy sin mirar lleva el sello NUEVA
  function ficha(f, ahora) {
    const estado = estadoFicha(f), el = nodo('button', 'rec-ficha rec-' + estado); el.type = 'button'; el.onclick = () => abre(f);
    const problema = f.tipo === 'encargo' ? D.problemas(f) : '', fecha = F.fechaDe(f, e.fechas), v = vista(f);
    if (estado === 'sin-mirar' && F.tramo(fecha, ahora) === 'Hoy') v.append(nodo('span', 'rec-nueva', 'NUEVA'));
    el.append(v, nodo('b', '', f.nombre));
    if (LISTA.enMain(f, e.enMain)) el.append(nodo('span', 'rec-main', 'En main'));
    if (e.juego === D.TODOS) el.append(nodo('span', 'rec-de', f.juego));   // con «Todos», de qué juego es
    if (fecha) el.append(nodo('span', 'rec-fecha', F.texto(fecha, ahora)));
    el.append(nodo('span', problema ? 'rec-fallo' : 'meta', problema || resumen(f)));
    if (D.origen(f)) el.append(nodo('span', 'meta', D.origen(f)));
    return el;
  }
  // lo que pasa los filtros, en el orden elegido
  function filtradas() {
    const filtro = { tipo: $('rec-tipo').value, estado: $('rec-estado').value, tarea: $('rec-tarea').value }, m = marcas();
    return F.ordena(e.fichas.filter(f => LISTA.pasa(f, filtro, m, e.enMain)), e.fechas, $('rec-orden').value);
  }
  // las fichas que se ven; ordenadas por fecha, con el título de su tramo (Hoy, Ayer…) delante de la primera de cada uno
  function conTramos(lista, ahora) {
    if ($('rec-orden').value === 'nombre') return lista.map(f => ficha(f, ahora));
    let antes = null;
    return lista.flatMap(f => {
      const t = F.tramo(F.fechaDe(f, e.fechas), ahora), el = ficha(f, ahora);
      if (t === antes) return [el];
      antes = t;
      return [nodo('h3', 'rec-dia', t === 'Sin fecha' && e.fechando ? 'Leyendo fechas…' : t), el];   // mientras se leen, lo que aún no tiene fecha no es «Sin fecha»
    });
  }
  function pintaLista() {
    const lista = filtradas(), ahora = Date.now();
    $('rec-lista').replaceChildren(...conTramos(lista.slice(0, e.vistos), ahora));
    if (!lista.length) $('rec-lista').append(nodo('div', 'vacio', e.cargando ? 'Leyendo la rama…' : e.rama ? 'Nada con ese filtro.' : 'Elige una rama para ver sus salidas.'));
    $('rec-mas').hidden = lista.length <= e.vistos; $('rec-mas').textContent = `Ver más (${lista.length - e.vistos})`;
    pintaCuenta(lista);
    pintaPendientes();
  }
  // «124 cosas · 18 sin mirar» de lo que pasa los filtros y, mientras se leen, cuántas fechas van
  function pintaCuenta(lista = filtradas()) {
    const n = lista.length, sin = lista.filter(f => estadoFicha(f) === 'sin-mirar').length;
    const partes = [n === 1 ? '1 cosa' : n + ' cosas'];
    if (sin) partes.push(sin + ' sin mirar');
    if (e.fechando) partes.push(`leyendo fechas ${e.fechando.hechas} de ${e.fechando.total}…`);
    $('rec-cuenta').textContent = e.cargando && !e.fichas.length ? '' : partes.join(' · ');
  }
  function pintaPendientes() {
    const n = Object.keys(e.pendientes).length;
    $('rec-pendientes').hidden = !n;
    $('rec-pendientes-n').textContent = n === 1 ? '1 marca sin guardar en el servidor' : n + ' marcas sin guardar en el servidor';
  }

  // ---- marcar: se ve al momento, queda pendiente en este navegador y se manda; lo que el servidor confirma deja de estar pendiente
  let cola = Promise.resolve();
  function marca(f, salida, estado, nota) {
    const r = M.pon(e.pendientes, salida, { estado, nota, juego: f.juego || e.juego, nombre: M.nombreValido(f.nombre), etapa: D.etapa(f) }, new Date().toISOString());
    if (!r.ok) { $('rec-aviso').textContent = 'No se puede marcar así (' + r.error + ').'; return; }
    e.pendientes = r.pendientes; apunta(PENDIENTES, e.pendientes); refresca(salida);
    cola = cola.then(mandaPendientes);
  }
  async function mandaPendientes() {
    const mandadas = e.pendientes, r = await M.guardar(mandadas, enviar);
    for (const [salida, id] of Object.entries(r.enviadas || {})) { const m = mandadas[salida]; e.guardadas[salida] = { estado: m.estado, nota: m.nota, fecha: m.fecha, id }; }
    e.pendientes = M.confirmadas(e.pendientes, mandadas, r.enviadas); apunta(PENDIENTES, e.pendientes);   // lo marcado mientras se mandaba sigue pendiente
    $('rec-aviso').textContent = r.ok ? '' : 'No se han guardado ' + (r.fallidas || []).length + ' marcas (' + ((r.fallidas || [])[0] || {}).motivo + '). Siguen en este navegador: «Reintentar».';
    pintaLista();
  }
  // las marcas y la nota de una salida, en su panel
  function controles(f, salida) {
    const caja = nodo('div', 'rec-controles'), nota = nodo('input');
    nota.type = 'text'; nota.placeholder = 'Nota…'; nota.maxLength = 1000; nota.value = (marcas()[salida] || {}).nota || ''; nota.setAttribute('aria-label', 'Nota');
    for (const estado of BOTONES) {
      const b = nodo('button', 'rec-b-' + estado, M.TEXTOS[estado]); b.type = 'button'; b.dataset.estado = estado;
      b.onclick = () => marca(f, salida, estado, nota.value); caja.append(b);
    }
    nota.onchange = () => { const actual = M.estadoDe(marcas(), salida); marca(f, salida, actual === 'sin-mirar' ? 'pendiente' : actual, nota.value); };
    caja.append(nota);
    return pulsados(caja, salida);
  }
  // los controles no se rehacen (la nota puede estar escribiéndose): solo cambia qué botón está pulsado
  function pulsados(caja, salida) {
    const actual = M.estadoDe(marcas(), salida);
    caja.querySelectorAll('button[data-estado]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.estado === actual)));
    return caja;
  }
  function refresca(salida) {
    const p = e.paneles.get(salida);
    if (p) { p.className = 'rec-panel rec-' + M.estadoDe(marcas(), salida); pulsados(p.querySelector('.rec-controles'), salida); }
    pintaLista();
  }

  // ---- comparar: cada salida abierta es un panel (en el móvil, uno debajo de otro); los paneles no se rehacen para no recargar los visores
  function abre(f) {
    const grupo = f.tipo === 'encargo' || f.tipo === 'propuestas';
    $('rec-encargo').hidden = !grupo;
    $('rec-encargo').textContent = grupo ? [f.etapa, f.nombre, D.origen(f), D.problemas(f)].filter(Boolean).join(' · ') : '';
    for (const s of salidasDe(f)) if (!e.abiertos.some(a => a.salida === s)) e.abiertos.push({ salida: s, ficha: f });
    pintaPaneles();
    $('rec-comparar').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function contenido(dentro, que) {
    const t = que.tipo;
    if (t === 'imagen') { const i = new Image(); i.src = await url(que.ruta); i.alt = que.nombre; return dentro.replaceChildren(i); }
    if (t === 'video' || t === 'audio') { const m = nodo(t); m.src = await url(que.ruta); m.controls = true; return dentro.replaceChildren(m); }
    const i = nodo('iframe'); i.title = que.nombre; i.dataset.mandos = '1';
    if (t === '3d') i.src = VISORES + 'visor-glb.html?src=' + encodeURIComponent(await url(que.ruta));
    else if (t === 'lonchas') i.src = `${VISORES}visor-lonchas.html?nombre=${encodeURIComponent(que.nombre)}&png=${encodeURIComponent(await url(que.ruta))}&json=${encodeURIComponent(await url(que.json))}`;
    else return dentro.replaceChildren(nodo('p', 'meta', 'Sin vista previa.'));
    dentro.replaceChildren(i); MANDOS.actualiza();
  }
  function panel({ salida, ficha: f }) {
    const que = D.panel(salida, e.rutas), el = nodo('section', 'rec-panel rec-' + M.estadoDe(marcas(), salida)); el.ficha = f;
    const barra = nodo('div', 'rec-barra'), cerrar = nodo('button', '', 'Cerrar'); cerrar.type = 'button';
    cerrar.onclick = () => { e.abiertos = e.abiertos.filter(a => a.salida !== salida); pintaPaneles(); };
    barra.append(nodo('b', '', que.nombre), nodo('span', 'meta', D.origen(que)));
    if (LISTA.enMain({ ruta: salida }, e.enMain)) barra.append(nodo('span', 'rec-main', 'En main'));
    barra.append(cerrar); barra.title = salida;
    const dentro = nodo('div', 'rec-dentro rec-' + que.tipo, 'Cargando…');
    contenido(dentro, que).catch(err => { dentro.textContent = fallo(err); });
    el.append(barra, dentro, controles(f, salida));
    RECURSOS_AMPLIAR.panel(el);   // zoom, «Encajar» y «Ver grande» (doble clic: pantalla completa)
    return el;
  }
  function pintaPaneles() {
    for (const [s, el] of e.paneles) if (!e.abiertos.some(a => a.salida === s)) { el.remove(); e.paneles.delete(s); }
    for (const a of e.abiertos) if (!e.paneles.has(a.salida)) { e.paneles.set(a.salida, panel(a)); $('rec-paneles').append(e.paneles.get(a.salida)); }
    $('rec-comparar').hidden = !e.abiertos.length;
    $('rec-cuantos').textContent = e.abiertos.length === 1 ? '1 abierto' : e.abiertos.length + ' abiertos';
    MANDOS.actualiza();
    GESTION_NAV.enlaceCambia();
  }

  // ---- la pestaña
  function esqueleto() {
    pan.innerHTML = RECURSOS_ESQUELETO.html(esc, G.REPO);
    $('rec-orden').value = F.ORDENES.includes(lee(ORDEN, '')) ? lee(ORDEN, '') : 'nuevas';
    $('rec-orden').onchange = () => { apunta(ORDEN, $('rec-orden').value); e.vistos = POR_PAGINA; pintaLista(); };
    $('rec-tipo').onchange = $('rec-estado').onchange = $('rec-tarea').onchange = () => { e.vistos = POR_PAGINA; pintaLista(); };
    $('rec-rama').onchange = () => eligeRama($('rec-rama').value);
    $('rec-actualizar').onclick = () => cargar(true);
    $('rec-reintentar').onclick = () => { cola = cola.then(mandaPendientes); };
    $('rec-mas').onclick = () => { e.vistos += POR_PAGINA; pintaLista(); };
    $('rec-cerrar-todo').onclick = () => { e.abiertos = []; pintaPaneles(); };
    MANDOS.arranca($('rec-mandos'), () => [...pan.querySelectorAll('#rec-paneles iframe[data-mandos]')]);
    RECURSOS_AMPLIAR.arranca($('rec-paneles'));
    // al volver a la pestaña del navegador (quizá otro día), Hoy, Ayer y NUEVA se recalculan
    if (document.addEventListener) document.addEventListener('visibilitychange', () => { if (!document.hidden && !pan.hidden) pintaLista(); });
  }
  function pinta() {
    if (!pan.firstChild) esqueleto();
    $('rec-sin-token').hidden = !!token();
    const juegos = e.listaJuegos || [];
    pintaRamas();
    pintaJuegos(juegos);
    $('rec-aviso').textContent = e.aviso;
    pintaTareas();
    pintaLista();
  }
  // el selector de rama: las ramas con trabajo, la mayor tarea primero; con el recuento de las que ya están en caché (sin llamadas extra)
  function pintaRamas() {
    const sel = $('rec-rama'), marcasR = M.mezcla({ ...e.marcasTodas, ...e.guardadas }, e.pendientes), recuentos = {};
    for (const r of e.ramas) { const a = fuente.archivosConocidos(r.nombre, r.sha); if (a) recuentos[r.nombre] = SEL.recuento(a, marcasR); }
    const opciones = SEL.opciones(e.ramas, recuentos, e.registro && e.registro.porRama, COLA_FORMATO.tam);
    sel.replaceChildren(...[{ valor: '', texto: e.ramas.length ? 'Elige una rama…' : 'Sin ramas' }, ...opciones].map(o => { const op = nodo('option', '', o.texto); op.value = o.valor; return op; }));
    sel.value = e.rama;
  }
  function eligeRama(nombre) {
    if (nombre === e.rama) return;
    e.rama = nombre; e.abiertos = []; e.vistos = POR_PAGINA; sinRama(); pintaPaneles(); pinta(); cargar(false);   // los paneles de otra rama no valen
  }
  // los juegos, en una rejilla de botones todos a la vista: «Todos» y después de la A a la Z; el elegido, pulsado (en naranja)
  function eligeOtro(id) {
    if (id === e.juego) return;
    e.juego = id; apunta(JUEGO, id); e.vistos = POR_PAGINA; GESTION_NAV.enlaceCambia(); cargar(false); pinta();
  }
  function pintaJuegos(juegos) {
    const todos = juegos.length ? [{ id: D.TODOS, texto: 'Todos', n: juegos.reduce((s, j) => s + j.n, 0) }] : [];
    $('rec-juegos').replaceChildren(...todos.concat(juegos).map(j => {
      const b = nodo('button', 'rec-juego', j.texto || j.id); b.type = 'button'; b.title = j.n === 1 ? '1 archivo' : j.n + ' archivos';
      b.setAttribute('aria-pressed', String(j.id === e.juego)); b.onclick = () => eligeOtro(j.id);
      return b;
    }));
  }
  // el filtro de tarea: las tareas que salen en las fichas del juego (las del nombre de sus salidas); se guarda la elegida si sigue saliendo
  function pintaTareas() {
    const sel = $('rec-tarea'), quiero = sel.value, tareas = D.tareas(e.fichas);
    sel.innerHTML = '<option value="">Toda tarea</option><option value="sin">Sin tarea</option>' + tareas.map(t => `<option value="${t}">Tarea ${t}</option>`).join('');
    sel.value = quiero === 'sin' || tareas.some(t => String(t) === quiero) ? quiero : '';
  }
  GESTION_NAV.seccion({ id: 'recursos', pan: 'pan-recursos', etiqueta: 'Recursos', orden: 8, grupo: 'produccion', cargar: () => cargar(false), enlace });
})();
