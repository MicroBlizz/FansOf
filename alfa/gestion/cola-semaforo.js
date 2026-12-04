// Fans Of · /gestion, pestaña COLA: el semáforo de Yoshi (tarea 540). Dice de un vistazo si se le puede encargar trabajo:
// verde libre, ámbar ocupado, rojo apagado o en pausa; desde cuándo está así y cuándo cambiará. Solo cálculo, sin reloj ni DOM:
// `historial` resume los runs terminados (lo llama cola-datos.js) y `estado` decide el color (lo pinta cola-semaforo-vista.js).
'use strict';
const COLA_SEMAFORO = (() => {
  const ESPERA_MS = 10 * 60e3;    // un run que esperó más que esto en la cola y arrancó tras un hueco…
  const HUECO_MS = 30 * 60e3;     // …de más que esto sin nada en Yoshi, arrancó porque Yoshi se encendió
  const VENTANA_MS = 21 * 864e5;  // los encendidos de las últimas 3 semanas
  const MIN_MUESTRAS = 3;         // con menos, no se estima a qué hora suele encenderse
  const SEGUIDO_MS = 5 * 60e3;    // dos trabajos con menos hueco que esto van seguidos: Yoshi no llegó a quedar libre
  const esYoshi = id => typeof id === 'string' && id.startsWith('yoshi');
  const ms = s => s ? Date.parse(s) : NaN;

  /** De los runs terminados (`hechos`) y el carril de cada workflow (`carriles`: path → carril), lo que el semáforo necesita de Yoshi:
   *  ultimoFin (ms o 0), rachaIni (ms en que empezó la última tanda de trabajos seguidos, o 0) y encendidos (ms en que arrancó un run que estaba esperando a que Yoshi se encendiera, de más viejo a más nuevo). */
  function historial(hechos, carriles, ahora) {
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

  /** El color del semáforo. `e`: { carriles (de la foto: id, encendido true|false|null), filas (de calcular(): t, resta), pausa (true|false|null),
   *  ultimoFin y rachaIni (ms o 0, de historial), suele (minuto del día o null) }. Devuelve null si no hay ningún carril de Yoshi, o
   *  { color ('verde'|'ambar'|'rojo'|null), estado ('libre'|'ocupado'|'apagado'|'pausa'|'sin-datos'), desde (ms o null), aprox (desde es una cota),
   *    finSeg (segundos hasta que se libera), esperaSeg (trabajo que espera), trabajos (cuántos), retenidos (los que esperan en un carril apagado
   *    mientras otro de Yoshi sigue encendido), pausa (la de generar recursos está puesta), suele }. */
  function estado(e) {
    const cs = e.carriles.filter(c => esYoshi(c.id));
    if (!cs.length) return null;
    const filas = e.filas.filter(f => esYoshi(f.t.carril)), base = { suele: e.suele, desde: e.ultimoFin || null, aprox: false, pausa: e.pausa === true };
    if (cs.every(c => c.encendido === null)) return { ...base, ...cuenta(filas, cs), color: null, estado: 'sin-datos' };
    if (cs.every(c => c.encendido === false)) return { ...base, ...cuenta(filas, cs), color: 'rojo', estado: 'apagado', aprox: true };
    // con algún carril encendido, lo que espera en uno apagado no hace que Yoshi esté ocupado
    const vivos = cs.filter(c => c.encendido !== false), enVivos = filas.filter(f => vivos.some(c => c.id === f.t.carril));
    const r = { ...base, ...cuenta(enVivos, vivos), retenidos: filas.length - enVivos.length };
    if (enVivos.length) return { ...r, color: 'ambar', estado: 'ocupado', desde: desdeOcupado(enVivos, e) };
    if (base.pausa) return { ...r, color: 'rojo', estado: 'pausa', desde: null };
    return { ...r, color: 'verde', estado: 'libre' };
  }
  /** Cuántos trabajos, cuánto suman y cuándo acaba el carril (de `cs`) con más trabajo. */
  function cuenta(filas, cs) {
    const seg = id => filas.filter(f => f.t.carril === id).reduce((a, f) => a + (f.resta || 0), 0);
    return { trabajos: filas.length, esperaSeg: filas.reduce((a, f) => a + (f.resta || 0), 0), finSeg: Math.max(0, ...cs.map(c => seg(c.id))), retenidos: 0 };
  }
  /** Desde cuándo está ocupado: el arranque del trabajo de ahora o, si empezó con otro aún en marcha o justo al acabar el anterior, el de esa tanda entera. */
  function desdeOcupado(filas, e) {
    const arranques = filas.filter(f => f.t.enCurso && f.t.arranque).map(f => f.t.arranque);
    if (!arranques.length) return null;
    const ini = Math.min(...arranques), seguido = e.ultimoFin && e.rachaIni && ini - e.ultimoFin <= SEGUIDO_MS;
    return seguido ? Math.min(ini, e.rachaIni) : ini;
  }

  /** El estado de la foto de la Cola `snap` (con su resumen `yoshi` de cola-datos.js; una foto vieja no lo trae), las filas `F` de calcular() y la `pausa`. */
  function deFoto(snap, F, pausa) {
    const y = snap.yoshi || {};
    return estado({ carriles: snap.carriles, filas: F, pausa, ultimoFin: y.ultimoFin || 0, rachaIni: y.rachaIni || 0, suele: y.suele ?? null });
  }

  return { deFoto, ESPERA_MS, HUECO_MS, SEGUIDO_MS, MIN_MUESTRAS, esYoshi, historial, sueleEncender, estado };
})();
