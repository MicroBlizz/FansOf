// Fans Of · TRAMOS: manda cómo acaba cada intento de un tramo (un nivel, una oleada, un jefe…) y los «raros» (cosas que no deberían pasar), anónimos, para ver en /gestion dónde un juego es demasiado difícil, fácil o se abandona (ADR 289).
// El juego lo configura una vez (TRAMOS.configurar({ juego, flag | grifo, abiertoSinFila, descripcion })) y luego: empieza(tramo) al arrancar el intento (devuelve un manejador) y fin(manejador o tramo, resultado, { margen, medidas }) al acabarlo; raro(nombre, detalle) para lo raro.
// Va por una cola propia de TELEMETRIA (rpc 'enviar_tramos'), así no pisa la configuración de otros usos (los escondidos de Pop). Solo manda si TELEMETRIA lo permitiría: flag abierto, DATOS.activo() y CUENTA.activa.
// El n.º de intento se cuenta en local por juego y tramo ('fansof-tramos:<juego>'): sube con cada intento mandado y vuelve a empezar al ganar el tramo, así «intento» = intentos hasta ganarlo.
// Lo inválido (fuera del contrato de datos) no se manda y avisa por consola solo en desarrollo. Contrato: docs del ADR 289 y servidor enviar_tramos.
'use strict';
const TRAMOS = (() => {
  const RESULTADOS = ['ganado', 'perdido', 'abandonado'], MAX_MEDIDAS = 8, MAX_INTENTO = 1000, MAX_SEGUNDOS = 86400;
  const RE = { juego: /^[a-z0-9-]{1,40}$/, tramo: /^[a-z0-9_.-]{1,40}$/, nombre: /^[a-z0-9_-]{1,40}$/, medida: /^[a-z_]{1,24}$/ };
  let cfg = null, cola = null, reloj = () => Date.now();
  const inicios = {}, raros = new Set();   // inicios: tramo → hora de inicio; raros: nombres ya mandados esta sesión

  // ---- lógica pura (sin reloj, azar, almacenamiento ni DOM) ----
  const finito = n => typeof n === 'number' && isFinite(n);
  // las medidas: objeto de como mucho 8 claves de nombre válido con números finitos; devuelve el motivo del fallo o ''
  function motivoMedidas(m) {
    const claves = Object.keys(m);
    if (claves.length > MAX_MEDIDAS) return 'más de ' + MAX_MEDIDAS + ' medidas';
    const mala = claves.find(k => !RE.medida.test(k) || !finito(m[k]));
    return mala ? 'medida «' + mala + '» inválida' : '';
  }
  // el motivo por el que un intento no vale, o '' si vale
  function motivoIntento(d) {
    if (!RE.juego.test(d.juego || '')) return 'juego inválido';
    if (!RE.tramo.test(d.tramo || '')) return 'tramo inválido';
    if (!RESULTADOS.includes(d.resultado)) return 'resultado inválido';
    if (d.margen !== null && !(finito(d.margen) && d.margen >= 0 && d.margen <= 1)) return 'margen fuera de 0..1';
    return motivoMedidas(d.medidas);
  }
  function motivoRaro(d) {
    if (!RE.juego.test(d.juego || '')) return 'juego inválido';
    return RE.nombre.test(d.nombre || '') ? '' : 'nombre inválido';
  }
  // el siguiente n.º de intento de un tramo y el contador que queda guardado (al ganar vuelve a empezar)
  function siguiente(cuentas0, tramo, resultado) {
    const n = Math.min(MAX_INTENTO, (cuentas0[tramo] || 0) + 1), nuevas = Object.assign({}, cuentas0);
    if (resultado === 'ganado') delete nuevas[tramo]; else nuevas[tramo] = n;
    return { intento: n, cuentas: nuevas };
  }
  const segundosDe = (t0, ahora) => t0 == null ? 0 : Math.max(0, Math.min(MAX_SEGUNDOS, Math.round((ahora - t0) / 1000)));
  const limpiaMedidas = m => (m && typeof m === 'object') ? m : {};
  function armaIntento(base, p) {
    const o = p.opciones || {};
    return Object.assign({ clase: 'tramo' }, base, {
      tramo: p.tramo, resultado: p.resultado, segundos: p.segundos, intento: p.intento,
      margen: o.margen == null ? null : o.margen, medidas: limpiaMedidas(o.medidas)
    });
  }
  const armaRaro = (base, nombre, detalle) => Object.assign({ clase: 'raro' }, base, { nombre, detalle: detalle == null ? null : String(detalle).replace(/\s+/g, ' ').slice(0, 200) });

  // ---- adaptador (navegador) ----
  const aviso = (motivo, que) => { if (typeof NUCLEO !== 'undefined' && NUCLEO.desarrollo && typeof console !== 'undefined') console.warn('TRAMOS: no se manda ' + que + ' (' + motivo + ')'); };
  const clave = () => 'fansof-tramos:' + cfg.juego;
  function leeCuentas() {
    try { const o = JSON.parse(localStorage.getItem(clave()) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }   // sin almacenamiento o dato roto: se empieza de cero
  }
  function guardaCuentas(c) {
    try { if (Object.keys(c).length) localStorage.setItem(clave(), JSON.stringify(c)); else localStorage.removeItem(clave()); } catch (e) { /* sin almacenamiento: el contador solo vale esta sesión */ }
  }
  const plataforma = () => (typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) ? 'movil' : 'pc';   // igual que errores.js, que lo calcula dentro de su función
  function base() {
    const v = typeof NUCLEO !== 'undefined' && NUCLEO.version ? NUCLEO.version : (typeof VERSION !== 'undefined' ? VERSION : '');
    return { juego: cfg.juego, version: String(v || '').slice(0, 24), alfa: typeof NUCLEO !== 'undefined' && !!NUCLEO.alfa, plataforma: plataforma() };
  }
  const manda = datos => { const id = cola.nueva(); cola.estado(id, datos, true); };
  const lista = () => !!cfg && !!cola && cola.activa;

  function configurar(c) {
    cfg = c;
    if (!c || !RE.juego.test(c.juego || '')) { aviso('juego inválido', 'nada: la configuración'); cola = null; return; }
    cola = TELEMETRIA.cola({ rpc: 'enviar_tramos', flag: c.flag, grifo: c.grifo, abiertoSinFila: c.abiertoSinFila, descripcion: c.descripcion || 'Mandar cómo acaba cada tramo' });
  }
  function empieza(tramo) { const h = { tramo, t0: reloj() }; inicios[tramo] = h.t0; return h; }
  // el intento se deja sin mandar ni contar (el jugador no llegó a tocar nada)
  function descarta(que) { const tramo = typeof que === 'string' ? que : (que && que.tramo); if (tramo) delete inicios[tramo]; }
  function fin(que, resultado, opciones) {
    if (!cfg) return false;
    const tramo = typeof que === 'string' ? que : (que && que.tramo);
    const t0 = que && typeof que === 'object' ? que.t0 : inicios[tramo];
    const o = opciones || {}, d = armaIntento(base(), { tramo, resultado, segundos: segundosDe(t0, reloj()), intento: 1, opciones: o });
    const motivo = motivoIntento(d);
    delete inicios[tramo];
    if (motivo) { aviso(motivo, 'el intento de «' + tramo + '»'); return false; }
    if (!lista()) return false;   // sin cuenta o con los datos apagados no se manda, y el contador no sube
    const s = siguiente(leeCuentas(), tramo, resultado);
    guardaCuentas(s.cuentas); d.intento = s.intento;
    manda(d); return true;
  }
  function raro(nombre, detalle) {
    if (!cfg) return false;
    const d = armaRaro(base(), nombre, detalle), motivo = motivoRaro(d);
    if (motivo) { aviso(motivo, 'el raro «' + nombre + '»'); return false; }
    if (raros.has(nombre) || !lista()) return false;
    raros.add(nombre); manda(d); return true;
  }
  return {
    configurar, empieza, descarta, fin, raro,
    // lo puro, abierto para probarlo y para quien quiera comprobar sus datos antes
    motivoIntento, motivoRaro, siguiente, segundosDe, armaIntento,
    // para los tests: reloj inyectable
    _reloj(f) { reloj = f || (() => Date.now()); },
  };
})();
