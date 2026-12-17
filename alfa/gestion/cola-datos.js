// Fans Of · /gestion, pestaña COLA: lee GitHub y guarda en este navegador lo que ya no cambia, para que cada refresco pida lo mínimo. Gemelo de herramientas/cola-actions/hooks/datos.ts.
// Lo guardado (claves «fansof.gestion.cola.*», en IndexedDB a través de COLA_ALMACEN, cola-almacen.js; antes en localStorage): los runs terminados por id con su intento (un run relanzado vuelve a la cola con el mismo id y otro intento: lo activo
// manda y se sobreescribe al acabar), el historial antiguo que falta por bajar, el runner de cada workflow, las duraciones, los recursos y la última foto para enseñarla al abrir.
// Cada refresco: la cola (en curso y en cola), los terminados desde el más nuevo hasta topar con lo ya guardado, los que estaban activos y ya no (uno a uno), un trozo del
// historial antiguo y los jobs solo de lo que está en curso. «Releer todo» lo vuelve a leer entero y sobreescribe por id sin borrar lo demás.
// HISTORIAL COMPARTIDO (servidor/106-gestion-cola.sql, ADR 021): con sesión de /gestion, cada refresco baja de Supabase lo que han subido los demás (desde la
// última vez) y sube lo que ha cambiado aquí; así Pepins y Arkioner ven lo mismo y lo que GitHub borra a los 90 días se queda. Guía: docs/guia/herramientas/cola-actions.md.
'use strict';
const COLA_DATOS = (() => {
  const { MUESTRAS, leerTitulo, etiquetaWf, esGenerar, flujoDe, tiempoDe, recursoDe, reintentos, entregadas, bytesPorRun, medirConRegistro, ramasAMirar, unirBytes, variantesDe, compararLotes, carrilDe, duracionRun, duracionPaso, cadencias, mediaCadencia } = COLA_MEDIDA;
  const P = 'fansof.gestion.cola.';
  // las claves que «Borrar lo guardado» quita (el token y el límite semanal son ajustes y se quedan)
  const K = { runs: P + 'runs', hist: P + 'historial', activos: P + 'activos', carriles: P + 'carriles', durs: P + 'duraciones-2', recs: P + 'recursos', plan: P + 'plan', foto: P + 'foto', sync: P + 'sync', ramas: P + 'ramas' };
  const LOTE = 10;          // llamadas a la vez
  const PAGINA = 50;        // terminados por página al buscar los nuevos
  const MAX_PAGINAS = 5;    // páginas de nuevos por refresco (si hay más, siguen en el próximo)
  const MAX_TROZOS = 60;    // trozos de 100 del historial al releer todo
  const MAX_NUEVAS = 60;    // duraciones por refresco (releer todo: MAX_RELEER)
  const MAX_RELEER = 300;
  const MAX_JOBS = 40;      // jobs de trabajos activos por refresco
  const DIA = 864e5;        // GitHub borra los artefactos al día: más viejos no se piden
  const ms = s => s ? Date.parse(s) : NaN;
  async function enLotes(lista, n, f) { for (let i = 0; i < lista.length; i += n) await Promise.all(lista.slice(i, i + n).map(f)); }
  // de cada run se guarda solo lo que se usa
  const CAMPOS = ['id', 'run_attempt', 'path', 'workflow_id', 'name', 'display_title', 'conclusion', 'created_at', 'run_started_at', 'updated_at'];
  // quién lo lanzó: actor (quien creó el run) y triggering_actor (quien lanzó este intento; cambia al relanzar). De GitHub viene el usuario entero: se guarda su login
  const QUIEN = ['actor', 'triggering_actor'], login = x => typeof x === 'string' ? x : x && x.login || null;
  const corto = r => Object.fromEntries([...CAMPOS.map(k => [k, r[k]]), ...QUIEN.map(k => [k, login(r[k])])]);

  const SOLAPE = 5 * 60e3;   // al bajar del servidor «desde la última vez», 5 min de margen por lo que otro guardaba a la vez
  const TROZO = 1000;        // runs por llamada al subir

  /** Bytes que ocupan los artefactos no caducados del repo (páginas de 100, con un tope de páginas por si algo va muy mal). */
  async function espacioArtefactos(gh) {
    let total = 0;
    for (let pag = 1; pag <= 30; pag++) {
      const lista = (await gh('/actions/artifacts?per_page=100&page=' + pag)).artifacts || [];
      lista.forEach(a => { if (!a.expired) total += a.size_in_bytes; });
      if (lista.length < 100) break;
    }
    return total;
  }

  /**
   * Lee GitHub y devuelve la foto de la cola. `gh(ruta)` llama a la API; `prever(parte, n)` va fijando el plan de la barra de avance; `todo`: releer todo.
   * `servidor`: { leer(desde), guardar(runs, carriles) } para el historial compartido, o null (sin sesión de /gestion: solo este navegador).
   */
  // todas las páginas de matching-refs (GitHub da 30 por página si no se pide más)
  async function refsDeRecursos(gh) {
    const todas = [];
    for (let p = 1; p <= 20; p++) {
      const lote = await gh('/git/matching-refs/heads/recursos?per_page=100&page=' + p);
      todas.push(...(Array.isArray(lote) ? lote : []));
      if (!Array.isArray(lote) || lote.length < 100) break;
    }
    return todas;
  }
  /** Bytes por run de los commits de las ramas de recursos (ADR 438). Las refs (matching-refs) y los commits solo de las ramas cuyo sha cambió: de cada rama se guarda en K.ramas su sha y lo leído ({ sha, bytes }), y la que no cambió da lo guardado sin llamar. Si falla, lo que haya. */
  async function bytesDeRamas({ gh, prever, leer, guardar, todo }) {
    prever('rama', 1);
    const listas = [];   // lo leído de las ramas que sí salieron, aunque otra falle
    try {
      const vistas = leer(K.ramas, {}), refs = await refsDeRecursos(gh), shas = {};
      for (const [r, v] of Object.entries(vistas)) if (v && v.sha && !todo) { shas[r] = v.sha; }
      const mirar = ramasAMirar(refs, shas), cambia = new Set(mirar.map(m => m.rama));
      for (const r of ramasAMirar(refs, {})) if (!cambia.has(r.rama)) listas.push(vistas[r.rama].bytes || {});   // sin cambios: lo guardado
      prever('rama', 1 + mirar.length);
      for (const { rama, sha } of mirar) {
        const bytes = bytesPorRun(await gh('/commits?sha=' + encodeURIComponent(rama) + '&per_page=100'));
        listas.push(bytes);
        vistas[rama] = { sha, bytes }; guardar(K.ramas, vistas);   // solo se anota la rama que se leyó entera
      }
    } catch (e) { /* sin permiso o sin red: vale lo leído hasta aquí, y lo demás va por artefacto */ }
    return unirBytes(listas);
  }
  /** Bytes de los runs sin medir: primero del registro de la base (`servidor.pedidos()`, una llamada) y solo los que no estén van a las ramas (commits). Sin registro (la función aún no existe, o sin sesión) todos van a las ramas. */
  async function bytesDe({ servidor, gh, prever, leer, guardar, todo }, runs) {
    let reg = { medidos: {}, faltan: runs };
    if (servidor && servidor.pedidos) {
      prever('registro', 1);
      try { reg = medirConRegistro(await servidor.pedidos(), runs); } catch (e) { /* sin registro: todo por el camino de GitHub, sin ruido */ }
    }
    return reg.faltan.length ? unirBytes([reg.medidos, await bytesDeRamas({ gh, prever, leer, guardar, todo })]) : reg.medidos;
  }
  async function actualizar({ gh, prever, leer, guardar, todo, servidor }) {
    const ahora = Date.now();
    const runs = leer(K.runs, {}), hist = leer(K.hist, {}), carriles = leer(K.carriles, {}), cache = leer(K.durs, {}), gs = leer(K.recs, {}), sync = leer(K.sync, {});
    const cambiados = new Set(), carrilesNuevos = {}, avisos = [];
    let leidoMin = Infinity;   // el más viejo leído en este refresco (al releer, el historial sigue desde ahí)
    // guarda un run terminado (sobreescribe por id); true si ya estaba igual (mismo intento y misma hora de fin)
    const meter = r => {
      const v = runs[r.id], igual = !!v && v.run_attempt === r.run_attempt && v.updated_at === r.updated_at;
      runs[r.id] = corto(r); leidoMin = Math.min(leidoMin, ms(r.created_at) || Infinity);
      if (!igual) cambiados.add(String(r.id));
      return igual;
    };
    const nota = (r, bytes, piezas) => { const lt = leerTitulo(String(r.display_title || 'recurso')); gs[r.id] = { titulo: lt.titulo, tt: lt.tipo, variantes: piezas, bytes, fin: ms(r.updated_at) }; };
    const aprende = (path, c) => { if (path && c && carriles[path] !== c) { carriles[path] = c; carrilesNuevos[path] = c; } };

    // 0. Historial compartido: lo que han subido los demás desde la última vez (un intento más nuevo o una hora de fin posterior manda; duración y tamaño, si aquí faltan).
    const habia = Object.keys(runs).length;
    if (servidor) {
      try {
        prever('servidor', 2);
        const d = await servidor.leer(sync.desde ? new Date(Date.parse(sync.desde) - SOLAPE).toISOString() : null);
        (d.runs || []).forEach(({ run: r, dur, bytes }) => {
          const v = runs[r.id], nuevo = !v || r.run_attempt > v.run_attempt || (r.run_attempt === v.run_attempt && ms(r.updated_at) > ms(v.updated_at));
          if (nuevo) { runs[r.id] = corto(r); if (v) { delete cache[r.id]; delete gs[r.id]; } }
          if (dur != null && cache[r.id] === undefined) cache[r.id] = dur;
          if (bytes != null && gs[r.id] === undefined && esGenerar(r) && r.conclusion === 'success') nota(r, bytes, variantesDe(r));
        });
        Object.entries(d.carriles || {}).forEach(([k, v]) => { carriles[k] = v; });
        if (!sync.desde && !habia) sync.subido = true;   // empezar de cero bajándolo todo: no hay nada propio que subir
        sync.desde = d.ahora;
      } catch (e) { avisos.push('No pude leer el historial compartido (' + e.message + '); sigo con lo de este navegador.'); }
    }

    // 1. La cola: lo activo manda sobre lo guardado.
    const activos = await COLA_CONTROL.sinTerminar(gh);   // todos los estados sin terminar y la cola entera: un fallido reiniciado que espera turno no es una fallida
    const vivos = new Set(activos.map(r => String(r.id)));

    // 2. Terminados nuevos: desde el más nuevo hasta topar con lo ya guardado (como mucho MAX_PAGINAS).
    for (let p = 1; ; p++) {
      prever('paginas', p);
      const d = (await gh('/actions/runs?status=completed&per_page=' + PAGINA + '&page=' + p)).workflow_runs;
      let visto = false;
      d.forEach(r => { if (meter(r)) visto = true; });
      if (d.length < PAGINA || (visto && !todo) || p >= MAX_PAGINAS) break;
    }
    // Los que estaban activos y ya no: si lo guardado no es de ese intento (un relanzado que acabó lejos de la página 1), se piden uno a uno.
    const antes = leer(K.activos, {});
    const sueltos = Object.entries(antes).filter(([id, a]) => !vivos.has(id) && !(runs[id] && runs[id].run_attempt >= a));
    prever('sueltos', sueltos.length);
    await enLotes(sueltos, LOTE, async ([id]) => { try { const r = await gh('/actions/runs/' + id); if (r.status === 'completed') meter(r); } catch (e) { /* borrado: nada que guardar */ } });
    guardar(K.activos, Object.fromEntries(activos.map(r => [r.id, r.run_attempt])));

    // 3. Historial antiguo: trozos de 100 más viejos que lo guardado (por fecha, que no se mueve como las páginas); uno por refresco. Al releer, todos, desde lo leído ahora.
    if (todo) hist.completo = false;
    for (let i = 0; !hist.completo && i < (todo ? MAX_TROZOS : 1); i++) {
      const viejo = todo ? leidoMin : Math.min(...Object.values(runs).map(r => ms(r.created_at)).filter(x => !isNaN(x)));
      if (!isFinite(viejo)) break;
      prever('historial', i + 1);
      const d = (await gh('/actions/runs?status=completed&per_page=100&created=' + encodeURIComponent('<' + new Date(viejo).toISOString()))).workflow_runs;
      d.forEach(meter);
      if (d.length < 100) hist.completo = true;
    }
    guardar(K.runs, runs); guardar(K.hist, hist);
    const hechos = Object.values(runs).filter(r => !vivos.has(String(r.id))).sort((a, b) => ms(b.updated_at) - ms(a.updated_at));

    // 4. Medias: últimos MUESTRAS correctos de cada workflow; «Generar recurso», cadencia por tipo (cola-medida.js). Al releer se recalculan todas.
    const porWf = {};
    for (const r of hechos) if (r.conclusion === 'success' && !esGenerar(r)) { const a = porWf[r.workflow_id] || (porWf[r.workflow_id] = []); if (a.length < MUESTRAS) a.push(r); }
    const mira = todo ? {} : cache;
    const faltan = [...Object.values(porWf).flat().filter(r => mira[r.id] === undefined), ...cadencias(hechos, mira).piden], nuevas = faltan.slice(0, todo ? MAX_RELEER : MAX_NUEVAS);
    prever('jobs', nuevas.length);
    await enLotes(nuevas, LOTE, async r => {
      const j = (await gh('/actions/runs/' + r.id + '/jobs?per_page=50')).jobs, L = j.flatMap(x => x.labels || []);
      cache[r.id] = (esGenerar(r) ? duracionPaso(j) : duracionRun(j)) || 0; cambiados.add(String(r.id));
      if (L.length) aprende(r.path, carrilDe(L));
    });
    const muestras = cadencias(hechos, cache).muestras;
    const usados = new Set([...Object.values(porWf).flat(), ...hechos.filter(esGenerar)].map(r => String(r.id)));
    Object.keys(cache).forEach(k => { if (!usados.has(k)) delete cache[k]; }); guardar(K.durs, cache);
    const medias = {}, media = d => ({ seg: Math.round(d.reduce((a, b) => a + b, 0) / d.length), n: d.length });
    for (const rs of Object.values(porWf)) { const d = rs.map(r => cache[r.id]).filter(x => x > 0); if (d.length) medias[etiquetaWf(rs[0])] = media(d); }
    Object.entries(muestras).forEach(([f, d]) => { if (d.length) medias[f] = mediaCadencia(d); });

    // 5. Recursos terminados: tamaño de lo que entregó (del registro de la base y, si falta, de los mensajes de las ramas de recursos, una llamada por rama que cambió; si un run no sale ahí, del artefacto, solo si tiene menos de un día) y tipo del título (sin tipo: imagen).
    const reint = reintentos(hechos), piezas = r => entregadas(r, reint);   // un lote en failure entrega las piezas buenas (ver entregadas en cola-medida.js)
    const sinVer = hechos.filter(r => esGenerar(r) && piezas(r) > 0 && (gs[r.id] === undefined || (todo && ahora - ms(r.updated_at) < DIA)));
    let enRama = {};
    if (sinVer.length) enRama = await bytesDe({ servidor, gh, prever, leer, guardar, todo }, sinVer);   // del registro de la base y, si falta, de las ramas; sin ninguno (o sin permiso): el camino de los artefactos
    sinVer.forEach(r => { if (enRama[r.id] !== undefined) nota(r, enRama[r.id], piezas(r)); });
    const sinRama = sinVer.filter(r => enRama[r.id] === undefined);
    const conArtefacto = sinRama.filter(r => ahora - ms(r.updated_at) < DIA).slice(0, todo ? Infinity : 10);
    sinVer.forEach(r => cambiados.add(String(r.id)));
    sinRama.filter(r => ahora - ms(r.updated_at) >= DIA).forEach(r => nota(r, 0, piezas(r)));
    prever('artefactos', conArtefacto.length);
    await enLotes(conArtefacto, LOTE, async r => nota(r, (await gh('/actions/runs/' + r.id + '/artifacts')).artifacts.filter(x => !x.expired).reduce((t, x) => t + x.size_in_bytes, 0), piezas(r)));
    guardar(K.recs, gs);
    const recursos = Object.entries(gs).map(([id, v]) => recursoDe(id, v)).sort((a, b) => b.fin - a.fin);

    // 6. Trabajos: jobs solo de lo que está en curso (para saber desde cuándo corre) y de lo que va a un workflow del que no se sabe el runner; el resto, el runner guardado.
    const piden = activos.filter(r => r.status === 'in_progress' || todo || !carriles[r.path]).slice(0, MAX_JOBS), jobs = {};
    prever('activos', piden.length);
    await enLotes(piden, LOTE, async r => {
      const j = (await gh('/actions/runs/' + r.id + '/jobs?per_page=50')).jobs, L = j.flatMap(x => x.labels || []);
      jobs[r.id] = j;
      if (L.length) aprende(r.path, carrilDe(L));
    });
    guardar(K.carriles, carriles);
    // Historial compartido: se sube lo que ha cambiado aquí (todo, la primera vez o al releer), en trozos.
    if (servidor) {
      // lo cambiado ahora más lo que no se pudo subir la vez anterior (sync.pendientes)
      const ids = (todo || !sync.subido) ? Object.keys(runs) : [...new Set([...cambiados, ...(sync.pendientes || [])])].filter(id => runs[id]);
      const lote = ids.map(id => ({ run: runs[id], dur: cache[id] ?? null, bytes: gs[id] ? gs[id].bytes : null }));
      try {
        if (lote.length || Object.keys(carrilesNuevos).length) for (let i = 0; i < Math.max(1, lote.length); i += TROZO) await servidor.guardar(lote.slice(i, i + TROZO), i ? null : carrilesNuevos);
        sync.subido = true; sync.pendientes = [];
      } catch (e) { sync.pendientes = ids; avisos.push('No pude subir al historial compartido (' + e.message + '); se reintenta en el próximo refresco.'); }
    }
    guardar(K.sync, sync);
    const trabajos = [];
    let extra = 0;
    activos.forEach(r => {
      const j = jobs[r.id], carril = j && j.length ? carrilDe(j.flatMap(x => x.labels || [])) : carriles[r.path];
      if (!carril) { extra++; return; }
      const flujo = flujoDe(r), lt = leerTitulo(String(r.display_title || flujo)), arr = (j || []).map(x => ms(x.started_at)).filter(x => !isNaN(x));
      trabajos.push({ id: r.id, creado: ms(r.created_at), nombre: esGenerar(r) ? lt.titulo : flujo, flujo, enCurso: r.status === 'in_progress',
        variantes: variantesDe(r), tipo: lt.tipo || 'imagen', carril, media: esGenerar(r) ? tiempoDe(medias[flujo], variantesDe(r)) : (medias[flujo] || medias[etiquetaWf(r)] || { seg: null }).seg, muestras: (medias[flujo] || { n: 0 }).n, gen: esGenerar(r), arranque: arr.length ? Math.min(...arr) : null, ref: r.head_branch + ' · ' + String(r.head_sha).slice(0, 7) });
    });
    // La GPU hace un «Generar recurso» detrás de otro: solo el primero en curso está en ella, desde que acabó el último (o desde que arrancó, si es después); los demás en curso esperan su media entera.
    const finGen = Math.max(0, ...hechos.filter(esGenerar).map(r => ms(r.updated_at)));
    trabajos.filter(t => t.gen && t.enCurso).sort((a, b) => (a.arranque || Infinity) - (b.arranque || Infinity))
      .forEach((t, i) => { t.arranque = i === 0 && t.arranque ? Math.max(finGen, t.arranque) : null; });
    trabajos.sort((a, b) => a.enCurso === b.enCurso ? a.id - b.id : a.enCurso ? -1 : 1);

    // 7. Runners: si el token no puede leerlos, se dan por encendidos.
    let online = null, aviso = '';
    try { online = new Set((await gh('/actions/runners?per_page=100')).runners.filter(r => r.status === 'online').flatMap(r => r.labels.map(l => l.name))); }
    catch (e) { aviso = 'No puedo ver los runners (el token necesita Administration: lectura). Los doy por encendidos.'; }
    // 8. Espacio de artefactos de GitHub (tope de 500 MB del plan) y tamaño del repo en KB (GitHub aconseja menos de 5 GB); herramientas/artefactos.py avisa desde el workflow. Lo que el token no pueda leer no se enseña.
    let artefactos = null, repoKb = null;
    try { artefactos = await espacioArtefactos(gh); } catch (e) { artefactos = null; }
    try { repoKb = (await gh('')).size; } catch (e) { repoKb = null; }
    aviso = [aviso, ...avisos].filter(Boolean).join(' ');
    const ids = [...new Set(trabajos.map(t => t.carril))];
    if (online) online.forEach(l => { if (l.startsWith('yoshi') && !ids.includes(l)) ids.push(l); });
    // el de generar recursos sale siempre (aunque esté apagado y sin nada en cola): es el que mira el semáforo de Yoshi
    if (online && !ids.includes(COLA_CONTROL.CARRIL)) ids.push(COLA_CONTROL.CARRIL);
    const ultimoFin = {};   // por carril, cuándo acabó su último trabajo (hechos va de más nuevo a más viejo)
    hechos.forEach(r => { const c = carriles[r.path]; if (c && !ultimoFin[c]) ultimoFin[c] = ms(r.updated_at); });
    const vivo = id => COLA_CONTROL.encendido({ enLinea: online ? online.has(id) : null, enCurso: trabajos.some(t => t.carril === id && t.enCurso), ultimoFin: ultimoFin[id] || 0 }, ahora);
    const carrilesSnap = ids.map(id => ({ id, etiqueta: id === 'github' ? 'GitHub (ubuntu)' : id, alojado: id === 'github', encendido: id === 'github' ? true : vivo(id) }))
      .sort((a, b) => Number(a.alojado) - Number(b.alojado) || a.id.localeCompare(b.id));
    // Semáforo de Yoshi (cola-semaforo.js): cuándo acabó su último trabajo y a qué hora local suele encenderse.
    const minuto = t => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
    const resumen = modo => { const hy = COLA_SEMAFORO.historial(hechos, carriles, ahora, modo); return { ultimoFin: hy.ultimoFin, rachaIni: hy.rachaIni, suele: COLA_SEMAFORO.sueleEncender(hy.encendidos.map(minuto)) }; };
    const yoshi = { generar: resumen('generar'), pruebas: resumen('pruebas') };
    const snap = { trabajos, extra, carriles: carrilesSnap, yoshi, medias, recursos, lotes: compararLotes(hechos, cache), fallidas: COLA_CONTROL.fallidas(hechos, ahora), caducadas: COLA_CONTROL.caducadas(hechos, ahora), artefactos, repoKb, actualizado: ahora, pendientes: faltan.length - nuevas.length, aviso,
      guardados: hechos.length, historialCompleto: !!hist.completo, compartido: !!servidor && !avisos.length };
    guardar(K.foto, snap);
    return snap;
  }

  return { actualizar, bytesDe, K };
})();
