// Fans of Pop · RAID, el ENVÍO de una tanda y qué hacer con su respuesta (aplicación, tarea 695, ADR 418: sale de sincronia.js para que no crezca). Sin reloj, azar, SAVE ni DOM:
// todo lo del estado de la sincronía entra por `ctx`. Depende de PP_RAID_TABLERO, PP_RAID_OBJETOS y PP_RAID_SINCRONIA_TANDA (se cargan antes).
// · propiasDe(t, forma, viva): las casillas que una tanda REPETIDA (el servidor ya la aplicó y su respuesta se perdió, así que viene con `reventadas: []`) reventó: las de sus acciones
//   (los pops de `forma(q)` y las `celdas` que reventó en local) que, con el estado del servidor ya puesto, están reventadas. Sin repetidos. Puede dar de más si otro jugador
//   reventó esa misma burbuja a la vez o antes (se paga un cofre de más): se acepta, es raro y el cofre solo se paga una vez (libreta de la raid).
// · crea(ctx) → { tomaTanda, manda, llamaRed, resuelve, confirma, fuerza }. ctx = { e (el estado de la sincronía), red, pelea, pideTrozos, forma, recibe, emit, reint (sincronia-reintento.js),
//   paraSondeo, resumen, siguiente, viva(x, y), maxTanda(), clave() }.
//   tomaTanda() saca del lote la próxima tanda (con su clave) o null; manda(t) envía la tanda t y resuelve su respuesta; resuelve(r, t) decide qué hacer con ella; confirma(datos, t) la da por buena; fuerza(acciones) vuelve a pedir sus trozos.
'use strict';
const PP_RAID_SINCRONIA_ENVIO = (() => {
  const T = PP_RAID_TABLERO;
  const O = PP_RAID_OBJETOS;
  const TA = PP_RAID_SINCRONIA_TANDA;

  function propiasDe(t, forma, viva) {
    const vistas = new Set(), fuera = [];
    for (const q of t.acciones) {
      for (const c of [...forma(q), ...q.celdas]) {
        const k = c[1] * T.LADO + c[0];
        if (vistas.has(k)) continue;
        vistas.add(k);
        if (!viva(c[0], c[1])) fuera.push([c[0], c[1]]);
      }
    }
    return fuera;
  }

  function crea({ e, red, pelea, pideTrozos, forma, recibe, emit, reint, paraSondeo, resumen, siguiente, viva, maxTanda, clave }) {
    // los objetos sueltos que caben en esta tanda (el servidor no admite más objetos que la capacidad); el resto espera a la siguiente
    function tomaSueltos(cupo) {
      const t = TA.tomaSueltos(e.sueltos, cupo);
      e.sueltos = t.resto;
      return t.tomados;
    }
    // lo del tablero (toques y objetos), los golpes y los golpes al punto débil JUNTOS, como mucho maxTanda(); y los objetos sueltos que quepan. La clave se fija aquí
    function tomaTanda() {
      const max = maxTanda();
      const acciones = e.lote.splice(0, max);
      const golpes = Math.min(e.pendG, max - acciones.length);
      e.pendG -= golpes;
      const quitados = e.debiles.splice(0, max - acciones.length - golpes), debiles = quitados.length;
      const sueltos = tomaSueltos(max - acciones.filter(q => q.k !== 'toque').length);
      return acciones.length || golpes || debiles || O.hay(sueltos) ? { acciones, golpes, debiles, danoDebil: quitados.reduce((a, d) => a + d, 0), sueltos, clave: pelea() ? clave() : null } : null;
    }
    // con golpes al punto débil (y el flag) va por pop_raid_pelear; sin objetos, por la función de siempre (pop_raid_tocar); con ellos, por pop_raid_jugar
    function llamaRed(t, toques, objetos, ids, vers) {
      if (pelea()) return red.pelear(e.id, t.clave, toques, t.golpes, t.debiles || 0, objetos, ids, vers);   // con la pelea, todo por ella: así cargan la barra de equipo
      const golpes = t.golpes + (t.debiles || 0);   // sin flag no se llega aquí con débiles (golpeDebil hace golpe()); por si acaso, valen como golpes
      return objetos.length ? red.jugar(e.id, toques, golpes, objetos, ids, vers) : red.tocar(e.id, toques, golpes, ids, vers);
    }
    async function manda(t) {
      const [ids, vers] = pideTrozos();
      const { toques, objetos } = TA.aRed(t);
      const r = await llamaRed(t, toques, objetos, ids, vers);
      e.vuelo = false;
      e.enviando = null;
      resuelve(r, t);
      await siguiente();
    }
    // vuelve a pedir el estado de los trozos de esas acciones (forzado, con versión 0)
    function fuerza(acciones) {
      for (const q of acciones) for (const [x, y] of [...forma(q), ...q.celdas]) e.forzar.add(T.trozoDe(x, y));
      e.sondeoPend = true;
    }
    // qué hacer con la respuesta de una tanda: si falla (salvo red con clave), no se reenvía; se vuelve a pedir lo que tocaba. Sus objetos
    // quedan como dudosos (el servidor pudo haberlos contado) hasta el siguiente estado, que dirá cuántos cuenta de verdad
    function resuelve(r, t) {
      if (r.ok) { e.retry = null; confirma(r.datos, t); return; }   // buena o `repetida` (el servidor ya la había aplicado): igual
      e.ultimoError = r.error;
      if (r.error === 'sin_red' && t.clave && !r.sinClave) { reint.pospone(t); return; }
      e.retry = null;
      e.dudosos = O.suma(e.dudosos, TA.objetosDe(t));
      emit('error', r.error);
      fuerza(t.acciones);
      if (r.error === 'raid_acabada') { e.acabada = true; paraSondeo(); emit('estado', resumen()); }
    }
    // la tanda valió; si el servidor se saltó algún objeto (tope, martillazo sin jefe), se avisa y se piden de nuevo los trozos de sus objetos.
    // Una repetida llega sin `reventadas`: sus propias salen de las casillas de la tanda que el estado del servidor ya trae reventadas
    function confirma(datos, t) {
      recibe(datos);
      const propias = datos.repetida ? propiasDe(t, forma, viva) : (datos.reventadas || []);
      if (propias.length) emit('propias', propias);
      const no = datos.rechazados || [];
      if (!no.length) return;
      emit('error', no[0].motivo);
      fuerza(t.acciones.filter(q => q.k !== 'toque'));
    }
    return Object.freeze({ tomaTanda, manda, llamaRed, resuelve, confirma, fuerza });
  }
  return Object.freeze({ crea, propiasDe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_ENVIO;
