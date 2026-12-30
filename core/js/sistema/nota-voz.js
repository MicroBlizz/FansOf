// Fans Of · LA NOTA DE VOZ del reporte de prueba (tarea 1053): el grabador (micrófono, tope de 60 s y de tamaño, sonido del juego
// callado mientras tanto) y su trozo de la ventana del botón «!» (reporte-prueba.js). Las reglas están en nota-voz-reglas.js.
'use strict';
const NOTA_VOZ = (() => {
  const R = NOTA_VOZ_REGLAS;
  const tr_ = s => (typeof tr === 'function' ? tr(s) : s);
  const soporta = f => MediaRecorder.isTypeSupported(f);

  function puede() {
    return window.isSecureContext !== false && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
      typeof MediaRecorder !== 'undefined' && !!R.formato(soporta);
  }

  // --- el sonido del juego: el altavoz de core (sonido.js) y los <audio>/<video> de la página que estén sonando
  function altavoz(callado) {
    if (typeof M === 'undefined' || typeof applyVolume !== 'function') return;   // sin sonido.js, M puede ser otra cosa del juego
    M.callado = callado;
    applyVolume();
  }
  function calla() {
    altavoz(true);
    const sonando = [...document.querySelectorAll('audio,video')].filter(e => !e.paused && !e.muted);
    sonando.forEach(e => e.pause());
    return () => {
      altavoz(false);
      sonando.forEach(e => Promise.resolve(e.play()).catch(err => console.warn('Nota de voz: no vuelve a sonar', err && err.message)));
    };
  }

  async function aDataURL(blob, tipo) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let letras = '';
    for (let i = 0; i < bytes.length; i += 0x8000) letras += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return R.prefijo(tipo) + btoa(letras);
  }

  // Estados: 'nada' → 'pidiendo' (permiso) → 'grabando' → 'parando' → 'listo'. `avisa()` se llama con cada cambio y cada segundo.
  function grabador(avisa) {
    const e = { estado: 'nada', segundos: 0, error: '', datos: null, url: null };
    let grabadora = null, micro = null, vuelve = null, reloj = null, cerrado = false, turno = 0;
    let trozos = [], bytes = 0, lleno = false, tipo = '';

    const pasa = (estado, error = '') => { e.estado = estado; e.error = error; avisa(); };
    // suelta el micrófono y devuelve el sonido; se puede llamar las veces que haga falta
    function suelta() {
      clearInterval(reloj); reloj = null;
      if (micro) { micro.getTracks().forEach(p => p.stop()); micro = null; }
      if (vuelve) { vuelve(); vuelve = null; }
    }
    function desengancha() {
      if (!grabadora) return;
      const g = grabadora; grabadora = null;
      g.ondataavailable = g.onstop = g.onerror = null;
      if (g.state !== 'inactive') g.stop();
    }
    function falla(nombre, causa) {
      if (causa) console.warn('Nota de voz: ' + nombre, causa.message || causa);
      try { desengancha(); } catch (err) { console.warn('Nota de voz: no se deja parar', err && err.message); }
      suelta();
      pasa('nada', R.errorMicro(nombre));
    }
    function trozo(ev) {
      const n = ev.data.size;
      if (!n || lleno) return;
      if (R.cabe(bytes, n, tipo)) { trozos.push(ev.data); bytes += n; } else lleno = true;
      if (lleno || R.hayQueParar(bytes, n, tipo)) para();
    }
    async function fin() {
      const mio = turno;
      grabadora = null;
      if (e.estado === 'grabando') e.estado = 'parando';   // se ha parado sola (p. ej., se desenchufa el micrófono)
      suelta(); avisa();
      try {
        const blob = new Blob(trozos, { type: tipo });
        if (!blob.size) { pasa('nada', R.errorMicro('vacia')); return; }
        const datos = await aDataURL(blob, tipo);
        if (cerrado || mio !== turno) return;
        e.datos = datos; e.url = URL.createObjectURL(blob);
        pasa('listo');
      } catch (err) { if (!cerrado && mio === turno) falla('lectura', err); }
    }
    function arranca(stream) {
      micro = stream;
      const formato = R.formato(soporta);
      grabadora = new MediaRecorder(stream, { mimeType: formato, audioBitsPerSecond: R.BITS });
      tipo = R.tipoLimpio(grabadora.mimeType) || R.tipoLimpio(formato);
      trozos = []; bytes = 0; lleno = false;
      grabadora.ondataavailable = trozo;
      grabadora.onstop = fin;
      grabadora.onerror = ev => falla('grabadora', ev && ev.error);
      vuelve = calla();
      grabadora.start(R.TROZO_MS);
      const inicio = Date.now();
      e.segundos = 0;
      reloj = setInterval(() => {
        e.segundos = (Date.now() - inicio) / 1000;
        if (e.segundos >= R.MAX_SEGUNDOS) para(); else avisa();
      }, 250);
      pasa('grabando');
    }
    async function graba() {
      if (cerrado || e.estado !== 'nada') return;
      const mio = ++turno;
      pasa('pidiendo');
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (err) {
        if (!cerrado && mio === turno) falla(err && err.name, err);
        return;
      }
      if (cerrado || mio !== turno) { stream.getTracks().forEach(p => p.stop()); return; }   // el permiso llega tarde: se suelta al momento
      try { arranca(stream); } catch (err) { falla(err && err.name, err); }
    }
    function para() {
      if (e.estado !== 'grabando') return;
      clearInterval(reloj); reloj = null;
      pasa('parando');
      try { if (grabadora.state !== 'inactive') grabadora.stop(); } catch (err) { falla('parar', err); }
    }
    function olvida() {
      if (e.url) URL.revokeObjectURL(e.url);
      e.url = null; e.datos = null; e.segundos = 0; trozos = [];
    }
    function borra() { if (e.estado === 'listo') { olvida(); pasa('nada'); } }
    function cierra() {
      cerrado = true; turno++;
      try { desengancha(); } catch (err) { console.warn('Nota de voz: no se deja parar', err && err.message); }
      suelta(); olvida();
    }
    return { e, graba, para, borra, cierra };
  }

  // --- su trozo de la ventana
  const MICRO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="#ffcb3d" stroke="#20102c" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 22h8" fill="none" stroke="#20102c" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function marcado() {
    return `<div class="nv-fila">
      <button type="button" id="nv-grabar">${MICRO}<span>${tr_('Grabar un audio')}</span></button>
      <span class="nv-punto" id="nv-punto" hidden></span><span id="nv-cuenta" hidden></span>
      <button type="button" id="nv-parar" hidden>${tr_('Parar')}</button>
      <button type="button" id="nv-oir" hidden></button>
      <button type="button" id="nv-borrar" hidden>${tr_('Borrar')}</button>
      </div>
      <small>${tr_('Transcribimos tu voz y luego borramos el audio: a los 7 días, 30 como mucho.')}</small>
      <div class="rp-aviso" id="nv-error" role="alert" hidden></div>`;
  }
  function estilo() {
    if (document.getElementById('nv-estilo')) return;
    const s = document.createElement('style'); s.id = 'nv-estilo';
    s.textContent = `.nv{display:grid;gap:4px}.nv [hidden]{display:none!important}.nv-fila{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#rp-caja #nv-grabar{display:inline-flex;gap:6px;align-items:center}#rp-caja button:disabled{opacity:.55;cursor:default}
.nv-punto{width:12px;height:12px;border-radius:50%;background:#e8323f;border:2px solid #20102c;animation:nv-late 1s infinite alternate}
@keyframes nv-late{to{opacity:.3}}`;
    document.head.appendChild(s);
  }
  // monta el trozo dentro de `hueco` y devuelve lo que necesita la ventana; `cambia()` avisa para rehacer el botón «Enviar»
  function monta(hueco, cambia) {
    estilo();
    hueco.className = 'nv';
    hueco.innerHTML = marcado();
    const $ = id => hueco.querySelector('#nv-' + id);
    let oyendo = null, congelado = false;
    const calla = () => { if (oyendo) { oyendo.pause(); oyendo = null; } };
    const g = grabador(pinta);
    function pinta() {
      const { estado, segundos, error } = g.e, grabando = estado === 'grabando';
      if (estado !== 'listo') calla();
      $('grabar').hidden = estado !== 'nada' && estado !== 'pidiendo';
      $('grabar').disabled = congelado || estado === 'pidiendo';
      $('punto').hidden = !grabando;
      $('cuenta').hidden = estado === 'nada' || estado === 'pidiendo';
      $('cuenta').textContent = R.contador(segundos);
      $('parar').hidden = !grabando;
      $('oir').hidden = $('borrar').hidden = estado !== 'listo';
      $('oir').textContent = oyendo ? tr_('Pausa') : tr_('Escuchar');
      $('oir').disabled = $('borrar').disabled = congelado;
      $('error').hidden = !error;
      $('error').textContent = error ? tr_(error) : '';
      cambia();
    }
    function oir() {
      if (oyendo) { calla(); pinta(); return; }
      const a = new Audio(g.e.url);
      a.onended = () => { oyendo = null; pinta(); };
      oyendo = a;
      Promise.resolve(a.play()).catch(err => { console.warn('Nota de voz: no se puede escuchar', err && err.message); oyendo = null; pinta(); });
      pinta();
    }
    $('grabar').onclick = g.graba;
    $('parar').onclick = g.para;
    $('oir').onclick = oir;
    $('borrar').onclick = g.borra;
    pinta();
    return {
      ocupado: () => ['pidiendo', 'grabando', 'parando'].includes(g.e.estado),   // también mientras se pide el permiso: si no, se enviaría sin la voz
      datos: () => g.e.datos,
      congela: si => { congelado = si; if (si) calla(); pinta(); },   // mientras se envía no se toca
      cierra: () => { calla(); g.cierra(); },
    };
  }

  return { puede, grabador, monta };
})();
