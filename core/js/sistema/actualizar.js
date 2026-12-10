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
  function crear(d) {
    let lista = false, contada = false, mirando = false, obligada = false, yaBajada = false;
    function marcaLista() {
      if (lista) return;
      lista = true;
      contada = !!d.avisaJuego();
    }
    async function mira() {
      const p = d.plugin();
      const obliga = !!d.hayObligar && d.hayObligar();
      if (!p || !d.abierto() || !(d.hayJuego() || obliga) || mirando || lista || obligada) return 'nada';
      mirando = true;
      try {
        const info = await p.comprobar();
        let que = decide(info, d.leeAviso(), d.ahora(), obliga);
        if (que === 'obligar') { yaBajada = !!info.descargada; obligada = !!d.avisaObligar(); if (!obligada) que = 'nada'; }   // el juego no lo cuenta: se juega (nunca se bloquea sin avisar)
        else if (!d.hayJuego()) que = 'nada';
        if (que === 'lista') marcaLista();
        if (que === 'preguntar') { d.guardaAviso({ version: info.version, en: d.ahora() }); await p.descargar(); }
        return que;
      } catch (e) {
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
    return { mira, alEstado, instalar, actualizarYa, lista: () => lista, contada: () => contada, obligada: () => obligada };
  }
  return { crear, decide, DIAS_ENTRE, ESPERA_MS, PRIORIDAD_OBLIGAR };
})();

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  (() => {
    const CLAVE = 'fansof-actualizar-aviso';
    let P = null;
    const plugin = () => {
      if (P !== null) return P;
      const C = window.Capacitor;
      P = C && typeof C.isNativePlatform === 'function' && C.isNativePlatform() && typeof C.isPluginAvailable === 'function' && C.isPluginAvailable('Actualizar') && typeof C.registerPlugin === 'function' ? C.registerPlugin('Actualizar') : false;
      return P;
    };
    if (!plugin()) return;   // en la web y en las versiones de la app sin el plugin: nada
    const a = ACTUALIZAR.crear({
      plugin,
      hayJuego: () => typeof HOOKS !== 'undefined' && !!(HOOKS['actualizacion-lista'] && HOOKS['actualizacion-lista'].length),
      abierto: () => NUCLEO.grifo('aviso-actualizar', 'Avisar en la app de Android de la versión nueva de Google Play; cerrado, no se pregunta', true),   // grifo de emergencia (ADR 396); abierto sin fila
      leeAviso: () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } },
      guardaAviso: v => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) { /* sin guardar: preguntará otra vez al abrir */ } },
      ahora: () => Date.now(),
      hayObligar: () => typeof HOOKS !== 'undefined' && !!(HOOKS['actualizacion-obligatoria'] && HOOKS['actualizacion-obligatoria'].length),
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
  })();
}
if (typeof module !== 'undefined') module.exports = ACTUALIZAR;
