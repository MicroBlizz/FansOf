// Fans Of · /gestion: la PASTILLA del semáforo de Yoshi (tarea 540), debajo del título «Gestión», para verlo nada más entrar sin abrir la Cola.
// Tres luces pequeñas y una frase corta; al tocarla abre Cola > B · Carriles, donde está el semáforo grande (cola-semaforo-vista.js).
// También pinta el semáforo con ojos (cola-mascota.js). Los datos son la última foto de la Cola (cola.js la pinta en cada refresco, también con la pestaña cerrada); sin sesión o sin token de GitHub no sale.
'use strict';
const COLA_SEMAFORO_PASTILLA = (() => {
  const VIEJA_MS = 15 * 60e3;   // con la foto más vieja que esto, la pastilla dice de qué hora son los datos
  // el título y la pastilla encogen (la pastilla corta su final con «…») para que Enlace y Salir sigan a su lado en el móvil
  const CSS = `.barra>div:first-child{flex:1;min-width:0}#sm-pastilla{display:flex;flex-wrap:wrap;gap:0 6px;min-width:0}.sm-pas{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;display:inline-flex;align-items:center;gap:6px;margin-top:6px;border:2px solid var(--texto);border-radius:999px;padding:3px 9px 3px 4px;background:var(--panel);color:var(--texto);font-size:12px;font-weight:600;cursor:pointer}
    .sm-pas .sm-mini{display:inline-flex;flex:none;gap:2px;background:#1d1d1d;border-radius:999px;padding:3px}.sm-mini i{width:10px;height:10px;border-radius:50%;background:#444}
    .sm-mini .rojo.on{background:#e8312c}.sm-mini .ambar.on{background:#ffb000}.sm-mini .verde.on{background:#22b14c}.sm-pas small{font-weight:400;color:var(--suave);overflow:hidden;text-overflow:ellipsis}`;

  // «42 min» o, pasada la hora, en horas redondas («3 h»): el detalle está en el semáforo grande
  const corto = t => { const m = Math.max(1, Math.round(t / 60e3)); return m < 60 ? m + ' min' : Math.round(m / 60) + ' h'; };

  /** La frase corta de la pastilla para el estado `s` de COLA_SEMAFORO.estado. `h`: { fmt(seg), hora(ms) }. */
  function texto(s, ahora, h, modo) {
    const hace = s.desde ? corto(ahora - s.desde) : '', [y, ...resto] = textoYoshi(s, ahora, h, hace);
    return [(modo === 'pruebas' ? 'Pruebas' : 'Generar') + y, ...resto];
  }
  function textoYoshi(s, ahora, h, hace) {
    // corto para que quepa en el móvil al lado de Enlace y Salir: el tiempo que lleva así, o la hora a la que se libera
    if (s.estado === 'libre') return [' libre', hace];
    if (s.estado === 'ocupado') return [' ocupado', s.finSeg ? 'hasta ' + h.hora(ahora + s.finSeg * 1000) : hace];
    if (s.estado === 'apagado') return [' apagado', hace ? '~' + hace : ''];
    if (s.estado === 'sin-runner') return [' sin runner', ''];
    return s.causa === 'gpu' ? [': Yoshi en uso', hace] : [' en pausa', ''];
  }

  const deCuando = (t, ahora, h) => { const d = new Date(t); return ahora - t > 12 * 3600e3 ? 'datos del ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') : 'datos de las ' + h.hora(t); };

  /** El HTML de la pastilla (vacío si no hay semáforo o no se sabe nada). `actualizado`: ms de la foto. */
  function html(s, actualizado, ahora, h, modo) {
    if (!s || !s.color) return '';
    const [que, mas] = texto(s, ahora, h, modo), luz = c => `<i class="${c}${s.color === c ? ' on' : ''}"></i>`;
    // con la foto vieja no se cuenta desde ahora («hasta las…» sería inventado): solo de cuándo son los datos
    const extra = actualizado && ahora - actualizado > VIEJA_MS ? deCuando(actualizado, ahora, h) : mas;
    return `<button type="button" class="sm-pas" title="${modo === 'pruebas' ? 'Yoshi de pruebas' : 'Yoshi de generar recursos'}: abrir Cola › B · Carriles"><span class="sm-mini">${luz('rojo')}${luz('ambar')}${luz('verde')}</span>${que}${extra ? ' <small>· ' + extra + '</small>' : ''}</button>`;
  }

  // ----- en la página -----
  // Dos pastillas, una al lado de la otra (en el móvil, si no caben, la segunda baja): el Yoshi de generar recursos y el de pruebas.
  // El semáforo con ojos mira solo el de generar recursos: sus frases son de arte y GPU.
  let caja = null;
  function monta(abrir) {
    if (caja) return caja;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    caja = document.createElement('div'); caja.id = 'sm-pastilla';
    document.getElementById('sub').insertAdjacentElement('afterend', caja);
    caja.addEventListener('click', ev => { if (ev.target.closest('.sm-pas')) abrir(); });
    document.getElementById('salir').addEventListener('click', () => { caja.innerHTML = ''; });
    return caja;
  }

  /** Pinta las pastillas con la foto `snap`, las filas `F` de calcular(), la `pausa` y el estado de la base `yoshi`; `abrir()` lleva a Cola › B · Carriles. Fuera de la sesión, vacías. */
  function pinta(snap, F, pausa, ahora, h, abrir, yoshi = null) {
    const c = monta(abrir), dentro = !document.getElementById('vista-panel').hidden;
    const de = m => dentro && snap ? COLA_SEMAFORO.deFoto(snap, F, pausa, m, yoshi) : null, g = de('generar');
    c.innerHTML = html(g, snap && snap.actualizado, ahora, h, 'generar') + html(de('pruebas'), snap && snap.actualizado, ahora, h, 'pruebas');
    // el semáforo con ojos (cola-mascota.js) va con la pastilla: mismos datos, mismo momento
    COLA_MASCOTA.pinta(g, g ? huecos(g, ahora, h, !!snap.actualizado && ahora - snap.actualizado > VIEJA_MS) : {});
  }
  /** Lo que rellena las frases del semáforo con ojos (con `vieja`, nada): cuánto lleva así, a qué hora se libera y a qué hora suele encenderse. */
  // con la foto vieja, sin tiempos: se contarían desde ahora y serían inventados (las frases dicen «un rato»)
  const huecos = (s, ahora, h, vieja) => vieja ? { t: '', fin: '', suele: null } : ({ t: s.desde ? h.fmt(Math.max(1, Math.round((ahora - s.desde) / 60e3)) * 60) : '', fin: s.finSeg ? h.hora(ahora + s.finSeg * 1000) : '', suele: s.suele === null || s.suele === undefined ? null : COLA_SEMAFORO_VISTA.reloj(s.suele) });

  return { html, pinta };
})();
