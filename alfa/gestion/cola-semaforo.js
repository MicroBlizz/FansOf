// Fans Of · /gestion, pestaña COLA: el semáforo de Yoshi (tarea 540). Dice de un vistazo si se le puede encargar trabajo:
// del Yoshi de generar recursos o del resto de Yoshi (MODOS): verde libre, ámbar ocupado, rojo apagado, sin runner o en pausa (por la GPU: «Yoshi en uso», tarea 714); desde cuándo está así y cuándo cambiará. Solo cálculo, sin reloj ni DOM:
// `historial` resume los runs terminados (lo llama cola-datos.js) y `estado` decide el color (lo pinta cola-semaforo-vista.js).
'use strict';
const COLA_SEMAFORO = (() => {
  const ESPERA_MS = 10 * 60e3;    // un run que esperó más que esto en la cola y arrancó tras un hueco…
  const HUECO_MS = 30 * 60e3;     // …de más que esto sin nada en Yoshi, arrancó porque Yoshi se encendió
  const VENTANA_MS = 21 * 864e5;  // los encendidos de las últimas 3 semanas
  const MIN_MUESTRAS = 3;         // con menos, no se estima a qué hora suele encenderse
  const SEGUIDO_MS = 5 * 60e3;    // dos trabajos con menos hueco que esto van seguidos: Yoshi no llegó a quedar libre
  // Dos modos (Pepins, 04-12): «generar» mira solo el carril de generar recursos (el mismo que COLA_CONTROL.CARRIL), el que se apaga cuando
  // Arkioner usa el PC y el que importa para encargar arte o sonido; «pruebas» mira los demás carriles de Yoshi (tests, humo, idiomas…), sin ese.
  const CARRIL = 'yoshi-generar-recurso';
  const MODOS = { generar: id => id === CARRIL, pruebas: id => typeof id === 'string' && id.startsWith('yoshi') && id !== CARRIL };
  const delModo = modo => MODOS[modo] || MODOS.generar;
  const ms = s => s ? Date.parse(s) : NaN;

  /** De los runs terminados (`hechos`) y el carril de cada workflow (`carriles`: path → carril), lo que el semáforo necesita de los carriles del `modo` ('generar' por defecto, o 'pruebas'):
   *  ultimoFin (ms o 0), rachaIni (ms en que empezó la última tanda de trabajos seguidos, o 0) y encendidos (ms en que arrancó un run que estaba esperando a que Yoshi se encendiera, de más viejo a más nuevo). */
  function historial(hechos, carriles, ahora, modo) {
    const esYoshi = delModo(modo);
    // cancelados y saltados fuera: un run que caduca esperando en la cola también trae run_started_at, sin haber corrido en Yoshi
    const ys = hechos.filter(r => esYoshi(carriles[r.path]) && r.conclusion !== 'cancelled' && r.conclusion !== 'skipped' && ms(r.run_started_at) > 0 && ms(r.updated_at) > 0)
      .map(r => ({ crea: ms(r.created_at), ini: ms(r.run_started_at), fin: ms(r.updated_at) })).sort((a, b) => a.ini - b.ini);
    const ultimoFin = ys.reduce((m, r) => Math.max(m, r.fin), 0);
    const encendidos = [];
    let finPrevio = 0, rachaIni = 0;
    ys.forEach(r => {
      if (r.ini - r.crea >= ESPERA_MS && finPrevio > 0 && r.ini - finPrevio >= HUECO_MS && ahora - r.ini <= VENTANA_MS) encendidos.push(r.ini);
      if (!finPrevio || r.ini - finPrevio > SEGUIDO_MS) rachaIni = r.ini;
      finPrevio = Math.max(finPrevio, r.fin);
    });
    return { ultimoFin, rachaIni, encendidos };
  }

  /** Minuto del día (0-1439) en que Yoshi suele encenderse: la mediana circular de `minutos` (los encendidos pasados a hora local), o null si hay pocos. */
  function sueleEncender(minutos) {
    if (minutos.length < MIN_MUESTRAS) return null;
    const ord = [...minutos].sort((a, b) => a - b);
    // se corta el día por el hueco más grande entre encendidos, para que las 23:50 y las 00:10 queden juntas
    let corte = 0, mayor = -1;
    ord.forEach((m, i) => { const sig = i + 1 < ord.length ? ord[i + 1] : ord[0] + 1440, h = sig - m; if (h > mayor) { mayor = h; corte = (i + 1) % ord.length; } });
    const giro = [...ord.slice(corte), ...ord.slice(0, corte).map(m => m + 1440)];
    const mitad = giro.length >> 1, med = giro.length % 2 ? giro[mitad] : (giro[mitad - 1] + giro[mitad]) / 2;
    return Math.round(med) % 1440;
  }

  /** La pausa de generar recursos: la manual (la variable de GitHub, `pausa`) o la del vigía por uso de la GPU, que solo sabe la base (`yoshi`, de
   *  COLA_YOSHI_ESTADO.deRespuesta; solo cuenta con latido reciente). { pausa, causa ('manual'|'gpu'|null), desde (ms, si la base lo sabe, o null) }. */
  function pausaDe(pausa, yoshi) {
    const y = yoshi && yoshi.vigente ? yoshi : null, gpu = !!y && y.estado === 'pausa-gpu', manual = pausa === true;
    const causa = manual ? 'manual' : gpu ? 'gpu' : null;
    return { pausa: !!causa, causa, desde: causa && y && y.estado === 'pausa-' + causa ? y.desde : null };
  }

  /** El color del semáforo. `e`: { carriles (de la foto: id, encendido true|false|null), filas (de calcular(): t, resta), pausa (true|false|null),
   *  yoshi (estado de la base o null, ver pausaDe), ultimoFin y rachaIni (ms o 0, de historial), suele (minuto del día o null) }. Devuelve null si la foto no trae el carril de generar recursos, o
   *  { color ('verde'|'ambar'|'rojo'|null), estado ('libre'|'ocupado'|'apagado'|'sin-runner'|'pausa'|'sin-datos'), desde (ms o null), aprox (desde es una cota),
   *    finSeg (segundos hasta que se libera), esperaSeg (trabajo que espera; con un solo carril, lo mismo), trabajos (cuántos),
   *    pausa (la de generar recursos está puesta), causa (de la pausa: 'manual', 'gpu' o null), suele }. */
  function estado(e) {
    const del = delModo(e.modo), cs = e.carriles.filter(c => del(c.id));
    if (!cs.length) return null;
    const filas = e.filas.filter(f => del(f.t.carril)), suma = fs => fs.reduce((a, f) => a + (f.resta || 0), 0), p = pausaDe(e.pausa, e.yoshi);
    const base = { suele: e.suele, desde: e.ultimoFin || null, aprox: false, pausa: p.pausa, causa: p.causa, trabajos: filas.length, esperaSeg: suma(filas), finSeg: suma(filas) };
    if (cs.every(c => c.encendido === null)) return { ...base, color: null, estado: 'sin-datos' };
    // con algún carril encendido, lo que espera en uno apagado no lo hace estar ocupado
    const vivos = cs.filter(c => c.encendido !== false), enVivos = filas.filter(f => vivos.some(c => c.id === f.t.carril));
    // la pausa es la de generar recursos; en pausa su runner puede salir como apagado: manda la pausa, salvo que aún acabe lo que tenía en marcha
    if (base.pausa && del(CARRIL) && !enVivos.some(f => f.t.enCurso)) return { ...base, color: 'rojo', estado: 'pausa', desde: p.desde };
    // sin runner que conteste pero con latido reciente de Yoshi en la base: está encendido y su runner se da de alta (arrancar-todo) o se ha caído
    if (!vivos.length) return encendidoSinRunner(e.yoshi) ? { ...base, color: 'rojo', estado: 'sin-runner' } : { ...base, color: 'rojo', estado: 'apagado', aprox: true };
    const fin = Math.max(0, ...vivos.map(c => suma(enVivos.filter(f => f.t.carril === c.id))));
    if (enVivos.length) return { ...base, trabajos: enVivos.length, esperaSeg: suma(enVivos), finSeg: fin, color: 'ambar', estado: 'ocupado', desde: desdeOcupado(enVivos, e) };
    return { ...base, color: 'verde', estado: 'libre' };
  }
  /** Yoshi dio latido hace poco (`yoshi`: COLA_YOSHI_ESTADO.deRespuesta o null): el PC está encendido aunque GitHub no vea sus runners. */
  const encendidoSinRunner = yoshi => !!yoshi && yoshi.vigente === true;
  /** Desde cuándo está ocupado: el arranque del trabajo de ahora o, si empezó con otro aún en marcha o justo al acabar el anterior, el de esa tanda entera. */
  function desdeOcupado(filas, e) {
    const arranques = filas.filter(f => f.t.enCurso && f.t.arranque).map(f => f.t.arranque);
    if (!arranques.length) return null;
    const ini = Math.min(...arranques), seguido = e.ultimoFin && e.rachaIni && ini - e.ultimoFin <= SEGUIDO_MS;
    return seguido ? Math.min(ini, e.rachaIni) : ini;
  }

  /** El estado de la foto de la Cola `snap` (con su resumen `yoshi` de cola-datos.js, uno por modo; una foto vieja no lo trae), las filas `F` de
   *  calcular(), la `pausa`, el `modo` ('generar' o 'pruebas') y el estado de la base `yoshiBase` (COLA_YOSHI_ESTADO.deRespuesta, opcional). */
  function deFoto(snap, F, pausa, modo, yoshiBase = null) {
    const y = (snap.yoshi && snap.yoshi[modo === 'pruebas' ? 'pruebas' : 'generar']) || {};
    return estado({ modo, carriles: snap.carriles, filas: F, pausa, yoshi: yoshiBase, ultimoFin: y.ultimoFin || 0, rachaIni: y.rachaIni || 0, suele: y.suele ?? null });
  }

  return { deFoto, pausaDe, CARRIL, MODOS, ESPERA_MS, HUECO_MS, SEGUIDO_MS, MIN_MUESTRAS, historial, sueleEncender, estado };
})();
