// Fans Of · ACTUALIZAR: la versión nueva de Google Play sin salir del juego (tarea 729, docs/guia/core/actualizar.md, ADR 372).
// En la app de Android, al poco de abrir, pregunta a Google Play si hay versión nueva. Si la hay, Google enseña SU ventana («Actualizar / No, gracias»)
// y la baja mientras se juega (In-App Updates en modo flexible). Cuando está lista, avisa al juego con fire('actualizacion-lista'): el juego lo cuenta
// a su manera (en Pop, Lola) y llama a ACTUALIZAR.instalar(). «Luego»: el juego lo vuelve a contar la próxima vez que se abra la app.
// Un juego que no se engancha a 'actualizacion-lista' no pregunta nada (no tendría quién avisar de que está lista).
// VERSIÓN IMPORTANTE (tarea 777, ADR 391): si la subida a Play la marcó con prioridad 4 o 5, no hay «Luego»: se lanza el hook 'actualizacion-obligatoria'
// y el juego pide ACTUALIZAR.actualizarYa(), que abre la actualización inmediata de Google (pantalla completa, instala y reinicia). Un juego sin ese hook
// sigue con el aviso normal. Si Google no responde (sin Play, sin red), nunca se obliga: se juega.
// Como mucho pregunta una vez cada DIAS_ENTRE días por la misma versión (no agobiar a quien dijo «No, gracias»).
// En la web no hace nada. Necesita el plugin nativo `Actualizar` (android-app, Actualizar.java); sin él (versiones viejas de la app), nada.
// Interruptor de seguridad: grifo «aviso-actualizar», abierto si no hay fila (se cierra desde /gestion → Config si algo falla, sin sacar versión).
// DIAGNÓSTICO (tarea 777): guarda lo último que pasó al mirar (qué respondió Google, o por qué no se le preguntó) y deja preguntar a mano; lo enseña
// el panel DEV (actualizar-dev.js). No manda nada a ningún servidor.
// ACTUALIZAR.crear(d) es la lógica sin página (para los tests); el final de este archivo la conecta con la app.
'use strict';
const ACTUALIZAR = (() => {
  const DIAS_ENTRE = 3;
  const PRIORIDAD_OBLIGAR = 4;   // de 0 a 5, la pone la subida a Play (herramientas/android/subir_play.py pone 5)
  const ESPERA_MS = 4000;   // tras abrir: que no se pise con la intro ni con la carga
  const DIA_MS = 24 * 60 * 60 * 1000;

  // ¿qué hacer con lo que dice Google Play? 'lista' (ya bajada), 'obligar' (versión importante), 'preguntar' o 'nada'. aviso = { version, en } de la última
  // vez que se preguntó. puedeObligar: algún juego sabe contar una versión importante; si no, se trata como una normal.
  function decide(info, aviso, ahora, puedeObligar) {
    if (!info) return 'nada';
    // importante: también si ya estaba bajada (se instala sin «Luego») o si se cerró la app a mitad de la inmediata (Google pide retomarla)
    const importante = puedeObligar && info.prioridad >= PRIORIDAD_OBLIGAR;
    if (importante && (info.descargada || info.enCurso || (info.hay && info.inmediata))) return 'obligar';
    if (info.descargada) return 'lista';
    if (!info.hay || !info.flexible) return 'nada';
    const reciente = aviso && aviso.version === info.version && ahora - aviso.en >= 0 && ahora - aviso.en < DIAS_ENTRE * DIA_MS;
    return reciente ? 'nada' : 'preguntar';
  }

  // d: { plugin(), abierto(), hayJuego(), hayObligar(), leeAviso(), guardaAviso(a), ahora(), avisaJuego(), avisaObligar() }
  // hayJuego / hayObligar: algún juego se ha enganchado a 'actualizacion-lista' / 'actualizacion-obligatoria'; avisaJuego / avisaObligar: se lo dice (true si lo cuenta)
  const mensaje = e => String((e && e.message) || e || '?');
  function crear(d) {
    let lista = false, contada = false, mirando = false, obligada = false, yaBajada = false;
    let ultimo = null;   // lo último que pasó al mirar, para el diagnóstico: { en, que, motivo?, info?, error? }
    // por qué no se le pregunta a Google ahora (null: sí se pregunta). 'mirando' y 'ya' no se apuntan: se queda lo último que respondió Google
    function porQueNo(p, obliga) {
      if (!p) return 'sin_plugin';
      if (!d.abierto()) return 'grifo_cerrado';
      if (!(d.hayJuego() || obliga)) return 'sin_juego';
      return mirando || lista || obligada ? 'ya' : null;
    }
    function marcaLista() {
      if (lista) return;
      lista = true;
      contada = !!d.avisaJuego();
    }
    async function mira() {
      const p = d.plugin();
      const obliga = !!d.hayObligar && d.hayObligar();
      const no = porQueNo(p, obliga);
      if (no) { if (no !== 'ya') ultimo = { en: d.ahora(), que: 'nada', motivo: no }; return 'nada'; }
      mirando = true;
      let info = null;
      try {
        info = await p.comprobar();
        let que = decide(info, d.leeAviso(), d.ahora(), obliga);
        if (que === 'obligar') { yaBajada = !!info.descargada; obligada = !!d.avisaObligar(); if (!obligada) que = 'nada'; }   // el juego no lo cuenta: se juega (nunca se bloquea sin avisar)
        else if (!d.hayJuego()) que = 'nada';
        ultimo = { en: d.ahora(), que, info };
        if (que === 'lista') marcaLista();
        if (que === 'preguntar') { d.guardaAviso({ version: info.version, en: d.ahora() }); await p.descargar(); }
        return que;
      } catch (e) {
        ultimo = { en: d.ahora(), que: 'fallo', info, error: mensaje(e) };   // con info: Google respondió, pero no pudo abrir su ventana
        return 'fallo';   // sin Google Play (instalada a mano) o sin red: se vuelve a mirar la próxima vez que se abra
      } finally { mirando = false; }
    }
    // la descarga falló o se canceló: se olvida que se preguntó, para volver a preguntar la próxima vez sin esperar 3 días
    function alEstado(ev) {
      const estado = ev && ev.estado;
      if (estado === 'descargada') marcaLista();
      if (estado === 'fallo' || estado === 'cancelada') d.guardaAviso(null);
    }
    // versión importante: Google abre su pantalla inmediata (o, si ya estaba bajada, se instala). Devuelve 'aceptada' (la app se reinicia sola),
    // 'cerrada' (el jugador cerró la pantalla de Google: el juego lo vuelve a pedir) o 'fallo' (Google no pudo: se suelta y se juega; se vuelve a mirar
    // al volver a la app). El plugin rechaza con su motivo (sin_play, no_hay, no_se_pudo): todos son «Google no pudo».
    async function actualizarYa() {
      const p = d.plugin();
      if (!p || !obligada) return 'fallo';
      if (yaBajada) { await p.instalar(); return 'aceptada'; }
      let r;
      try { r = await p.actualizarYa(); } catch (motivo) { r = { fallo: true, motivo }; }
      if (r && r.aceptada) return 'aceptada';
      if (r && r.fallo) { obligada = false; return 'fallo'; }
      return 'cerrada';
    }
    async function instalar() { const p = d.plugin(); if (!p || !lista) return false; await p.instalar(); return true; }
    // diagnóstico: preguntar a Google a mano, sin hacer nada con la respuesta ({ info } o { error })
    async function preguntar() {
      const p = d.plugin();
      if (!p) return { error: 'sin_plugin' };
      try { return { info: await p.comprobar() }; } catch (e) { return { error: mensaje(e) }; }
    }
    return { mira, alEstado, instalar, actualizarYa, preguntar, lista: () => lista, contada: () => contada, obligada: () => obligada, ultimo: () => ultimo };
  }
  // por qué no se conecta con el plugin nativo (diagnóstico, tarea 777): 'sin_capacitor', 'no_nativa', 'sin_comprobar' (Capacitor sin isPluginAvailable),
  // 'plugin_no_registrado' (la app no trae «Actualizar») o 'sin_registrar' (Capacitor sin registerPlugin); null si todo está bien. nombres: los plugins que la app dice tener
  function motivoSinPlugin(C) {
    if (!C) return { motivo: 'sin_capacitor', plugins: [] };
    const plugins = Array.isArray(C.PluginHeaders) ? C.PluginHeaders.map(h => h && h.name).filter(Boolean) : [];
    if (typeof C.isNativePlatform !== 'function' || !C.isNativePlatform()) return { motivo: 'no_nativa', plugins };
    if (typeof C.isPluginAvailable !== 'function') return { motivo: 'sin_comprobar', plugins };
    if (!C.isPluginAvailable('Actualizar')) return { motivo: 'plugin_no_registrado', plugins };
    // la app no carga @capacitor/core: su puente da los plugins en Capacitor.Plugins y no siempre trae registerPlugin (como en pagos.js)
    if (typeof C.registerPlugin !== 'function' && !(C.Plugins && C.Plugins.Actualizar)) return { motivo: 'sin_registrar', plugins };
    return { motivo: null, plugins };
  }
  return { crear, decide, motivoSinPlugin, DIAS_ENTRE, ESPERA_MS, PRIORIDAD_OBLIGAR };
})();

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  (() => {
    const CLAVE = 'fansof-actualizar-aviso';
    let P = null;
    const plugin = () => {
      if (P !== null) return P;
      const C = window.Capacitor;
      P = ACTUALIZAR.motivoSinPlugin(C).motivo ? false : typeof C.registerPlugin === 'function' ? C.registerPlugin('Actualizar') : C.Plugins.Actualizar;
      return P;
    };
    ACTUALIZAR.sinPlugin = ACTUALIZAR.motivoSinPlugin(window.Capacitor);   // para el diagnóstico del panel DEV: por qué no hay plugin (o null)
    if (ACTUALIZAR.sinPlugin.motivo) return;   // en la web y en las versiones de la app sin el plugin: nada (el diagnóstico dice por qué: ACTUALIZAR.sinPlugin)
    try { armar(); } catch (e) { ACTUALIZAR.errorInicio = String((e && e.message) || e); }   // si algo falla al conectar (también registerPlugin), el diagnóstico lo enseña
    function armar() {
    const hayHook = n => typeof HOOKS !== 'undefined' && !!(HOOKS[n] && HOOKS[n].length);
    const abierto = () => NUCLEO.grifo('aviso-actualizar', 'Avisar en la app de Android de la versión nueva de Google Play; cerrado, no se pregunta', true);   // grifo de emergencia (ADR 396); abierto sin fila
    const a = ACTUALIZAR.crear({
      plugin,
      hayJuego: () => hayHook('actualizacion-lista'),
      abierto,
      leeAviso: () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } },
      guardaAviso: v => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) { /* sin guardar: preguntará otra vez al abrir */ } },
      ahora: () => Date.now(),
      hayObligar: () => hayHook('actualizacion-obligatoria'),
      avisaObligar: () => fire('actualizacion-obligatoria') !== '',
      avisaJuego: () => fire('actualizacion-lista') !== '',   // el juego que lo cuenta devuelve un texto (cualquiera) desde su hook
    });
    plugin().addListener('estado', a.alEstado);
    let empezado = false;   // hasta que ha cargado el código del juego no se mira (su hook aún no está enganchado)
    const empieza = () => setTimeout(() => { empezado = true; a.mira(); }, ACTUALIZAR.ESPERA_MS);
    if (typeof PUERTA_CARGA !== 'undefined') PUERTA_CARGA.alCodigo(empieza); else window.addEventListener('load', empieza);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && empezado) a.mira(); });   // al volver a la app
    ACTUALIZAR.instalar = a.instalar;
    ACTUALIZAR.actualizarYa = a.actualizarYa;
    ACTUALIZAR.lista = a.lista;
    ACTUALIZAR.ultimo = a.ultimo;
    ACTUALIZAR.preguntar = a.preguntar;
    ACTUALIZAR.estado = () => ({ grifo: abierto(), lista: hayHook('actualizacion-lista'), obligatoria: hayHook('actualizacion-obligatoria'), empezado });
    }
  })();
}
if (typeof module !== 'undefined') module.exports = ACTUALIZAR;
