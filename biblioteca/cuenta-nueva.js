// Fans Of · MI CUENTA de la web, las vistas de la ventana (tarea 1079, ADR 497); la abre cuenta-web.js.
// La abre biblioteca/cuenta-web.js con su ctx. Cuatro vistas:
//   · fuera: ENTRAR (Google primero) y, tras pedir el enlace, MIRA TU CORREO, que se queda hasta entrar o elegir otro email.
//   · ficha: nombre y cara en una sola pantalla; sale sola la primera vez y desde «Cambiar cara o nombre».
//   · dentro: MIS JUEGOS (SEGUIR JUGANDO, GUARDADOS y TUS VOTOS DE HOY) y AJUSTES (cuenta-ajustes.js).
//   · espera: mientras llega el perfil.
// Las reglas son CUENTA_PERFIL y los casos de uso CUENTA_WEB_CASOS. Usa t(), esc(), CUENTA, CARAS_CUENTA, CUENTA_PESTANAS, CUENTA_AJUSTES y avisar().
'use strict';
const CUENTA_NUEVA = (() => {
  const PESTANAS = ['juegos', 'ajustes'], CARAS_DE_ENTRADA = 12;
  const sub = texto => `<h4 class="cuenta-sub ol">${esc(t(texto))}</h4>`;
  const titulo = texto => `<h3 class="ol" id="cuenta-titulo">${esc(texto)}</h3>`;
  let enviado = '';   // el email al que se ha mandado el enlace en esta visita

  // ---------- fuera: ENTRAR y MIRA TU CORREO ----------
  async function pedirEnlace(caja, ctx, motivo, email, b) {
    if (!CUENTA_PERFIL.limpiarEmail(email).ok) { window.avisar(t('Ese email no parece bien escrito')); return; }
    b.disabled = true;
    try { await ctx.enviarEnlace(email); enviado = email; fuera(caja, ctx, motivo); window.avisar(t('Mira tu correo y abre el enlace'), true); }
    catch (e) { b.disabled = false; ctx.fallo(e); }
  }
  function correo(caja, ctx, motivo, email) {
    caja.innerHTML = titulo(t('MIRA TU CORREO')) + `<p>${t('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(email) + '</b>' })}</p>`
      + `<p class="cu-vacio">${esc(t('¿No llega? Mira en el correo no deseado.'))}</p>`;
    const otra = ctx.boton(t('ENVIAR OTRA VEZ'), 'boton sec cu-ancho', () => pedirEnlace(caja, ctx, motivo, email, otra));
    caja.append(otra, ctx.boton(t('USAR OTRO EMAIL'), 'cu-enlace', () => { enviado = ''; fuera(caja, ctx, motivo); caja.querySelector('#cuenta-email-web').focus(); }));
  }
  function fuera(caja, ctx, motivo) {
    if (enviado) { correo(caja, ctx, motivo, enviado); return; }
    caja.innerHTML = titulo(t('ENTRAR')) + `<p>${esc(motivo || t('Guarda tu partida, sigue en otro aparato y vota los prototipos. Sin contraseña.'))}</p>`
      + (CUENTA.emailPendiente ? `<p class="cuenta-pendiente">${t('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })}</p>` : '');   // de otra visita: puede haber caducado, así que se ofrece todo
    const google = document.createElement('div'); google.hidden = true;
    google.append(ctx.boton(t('ENTRAR CON GOOGLE'), 'boton ol cu-ancho', () => CUENTA.entrarConGoogle().catch(ctx.fallo)));
    google.insertAdjacentHTML('beforeend', `<p class="cu-o">${esc(t('o con tu email'))}</p>`);
    const form = document.createElement('form'); form.noValidate = true;   // Intro también lo envía; el aviso de email mal escrito es el nuestro
    form.innerHTML = '<input id="cuenta-email-web" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" aria-label="Email">';
    const b = ctx.boton(t('ENVIARME UN ENLACE'), 'boton ol cu-ancho', null); b.type = 'submit'; form.append(b);
    form.onsubmit = e => { e.preventDefault(); pedirEnlace(caja, ctx, motivo, form.querySelector('input').value.trim(), b); };
    caja.append(google, form);
    caja.insertAdjacentHTML('beforeend', `<small class="cuenta-edad">${esc(t('Para guardar tu cuenta tienes que tener 14 años o más. Si eres menor, pide a tu padre, madre o tutor que lo haga contigo.'))}</small>` + ctx.leyes());
    ctx.googleListo().then(si => { if (!si) return; google.hidden = false; b.className = 'boton sec cu-ancho'; });   // con Google, el email pasa a segundo
  }

  // ---------- ficha: nombre y cara ----------
  const caraBoton = (id, elegida) => `<button type="button" class="cu-cara-op${id === elegida ? ' on' : ''}" data-cara="${esc(id)}" role="radio" aria-checked="${id === elegida}" aria-label="${esc(CUENTA_PERFIL.nombrePersonaje(id, CARAS_CUENTA))}">`
    + `<img src="${esc(CARAS_CUENTA.ruta(id, RUTA_WEB('')))}" alt="" width="72" height="72"></button>`;
  function ficha(caja, ctx, alAcabar) {
    const p = ctx.casos.perfil(), nueva = !p.nombre;
    let cara = p.cara, ids = CUENTA_PERFIL.carasDeEntrada(CARAS_CUENTA, cara, CARAS_DE_ENTRADA);
    caja.innerHTML = titulo(t(nueva ? '¿CÓMO TE LLAMAS?' : 'TU NOMBRE Y TU CARA')) + `<p>${esc(t('Es el que ven los demás en las clasificaciones y las partidas. Se cambia en todos tus juegos.'))}</p>`
      + `<form novalidate><input id="cuenta-nombre-web" type="text" maxlength="14" autocomplete="nickname" placeholder="${esc(t('Tu nombre'))}" aria-label="${esc(t('Tu nombre'))}" value="${esc(p.nombre)}">`
      + sub('ELIGE TU CARA') + `<div class="cu-caras" role="radiogroup" aria-label="${esc(t('ELIGE TU CARA'))}"></div></form>`;
    const form = caja.querySelector('form'), rejilla = caja.querySelector('.cu-caras');
    const pinta = () => { rejilla.innerHTML = ids.map(id => caraBoton(id, cara)).join(''); };
    rejilla.onclick = e => { const b = e.target.closest('.cu-cara-op'); if (!b) return; cara = b.dataset.cara; pinta(); rejilla.querySelector('.on').focus(); };
    const mas = ctx.boton(t('Ver las {n} caras', { n: CARAS_CUENTA.ids.length }), 'cu-enlace', () => { ids = CARAS_CUENTA.ids; mas.remove(); pinta(); });
    const listo = ctx.boton(t('GUARDAR Y SEGUIR'), 'boton ol cu-ancho', null); listo.type = 'submit';
    form.append(mas, listo);
    if (!nueva) form.append(ctx.boton(t('VOLVER'), 'cu-enlace', alAcabar));
    form.onsubmit = async e => {
      e.preventDefault(); listo.disabled = true;
      const r = await ctx.casos.guardarPerfil({ nombre: form.querySelector('input').value, cara });
      listo.disabled = false;
      if (r.cambiado) ctx.alCambiarPerfil();
      if (!r.ok) { window.avisar(ctx.aviso(r)); if (r.motivo !== 'red') form.querySelector('input').focus(); return; }
      alAcabar();
    };
    pinta();
  }

  // ---------- dentro: MIS JUEGOS y AJUSTES ----------
  const cuando = c => (c.clave === 'hoy' ? t('Hoy') : c.clave === 'ayer' ? t('Ayer') : t('Hace {n} días', { n: c.n }));
  // el dibujo del juego: su cartel o, si aún no tiene, su primera captura (juegos-datos-regla.js)
  function dibujo(j) {
    const im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.width = 1280; im.height = 720;
    im.onerror = () => im.remove();
    im.src = j.cartel;
    return im;
  }
  function tarjeta(j, grande) {
    const a = document.createElement('a'); a.className = 'cu-seguir' + (grande ? ' grande' : ''); a.href = j.jugar;
    a.append(dibujo(j));
    a.insertAdjacentHTML('beforeend', `<span class="cu-pie"><span><b>${esc(j.nombre)}</b><small>${esc(cuando(j.cuando))}</small></span>${grande ? `<span class="boton ol">${esc(t('JUGAR'))}</span>` : ''}</span>`);
    return a;
  }
  async function seguir(hueco, ctx) {
    const r = await ctx.juegos().then(juegos => ctx.casos.seguirJugando(juegos, new Date()), e => { console.warn('Mi cuenta: no ha llegado el catálogo de juegos', e); return { ok: false }; });
    if (!hueco.isConnected) return;   // ha cambiado de pestaña mientras llegaba
    hueco.innerHTML = sub('SEGUIR JUGANDO'); hueco.removeAttribute('aria-busy');
    if (!r.ok) { hueco.insertAdjacentHTML('beforeend', `<p class="cu-vacio">${esc(t('No hemos podido leer tus partidas. Prueba otra vez en un rato.'))}</p>`); return; }
    if (!r.juegos.length) { hueco.insertAdjacentHTML('beforeend', `<p class="cu-vacio">${esc(t('Cuando juegues con tu cuenta, tu partida saldrá aquí.'))}</p><a class="boton ol cu-ancho" href="${RUTA_WEB('games/pop/')}">${esc(t('JUGAR A {j}', { j: 'FANS OF POP' }))}</a>`); return; }
    const fila = document.createElement('div'); fila.className = 'cu-seguir-fila';
    fila.append(...r.juegos.map((j, i) => tarjeta(j, i === 0)));
    hueco.append(fila);
  }
  function misJuegos(panel, ctx) {
    const hueco = document.createElement('div'); hueco.className = 'cu-hueco'; hueco.setAttribute('aria-busy', 'true'); hueco.innerHTML = sub('SEGUIR JUGANDO');
    // los guardados y los votos pueden llegar del servidor con la ventana ya abierta: se repintan mientras siga en pantalla
    const marcados = document.createElement('div'), pinta = () => {
      if (!marcados.isConnected) { document.removeEventListener('votos:cambio', pinta); return; }
      CUENTA_PESTANAS.marcados(marcados, ctx).catch(e => console.warn('Mi cuenta: no ha llegado el catálogo de juegos', e));
    };
    panel.append(hueco, marcados); seguir(hueco, ctx); pinta(); document.addEventListener('votos:cambio', pinta);
    CUENTA_PESTANAS.pase(panel);
  }
  function pestana(caja, ctx, cual, antes) {
    caja.querySelectorAll('.cu-pestanas button').forEach(b => { const on = b.dataset.pestana === cual; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const panel = caja.querySelector('.cu-panel'); panel.innerHTML = '';
    (cual === 'ajustes' ? CUENTA_AJUSTES.pintar : misJuegos)(panel, ctx);
    TRANSICION_PESTANAS.entra(panel, PESTANAS, antes, cual);
  }
  function dentro(caja, ctx) {
    enviado = '';
    let actual = 'juegos';
    caja.innerHTML = `<div class="cu-cab"><img class="cu-cara" width="88" height="88" alt=""><div class="cu-quien"><h3 class="ol" id="cuenta-titulo"></h3></div></div>`
      + `<div class="cu-pestanas" role="tablist"><button type="button" role="tab" data-pestana="juegos">${esc(t('MIS JUEGOS'))}</button><button type="button" role="tab" data-pestana="ajustes">${esc(t('AJUSTES'))}</button></div><div class="cu-panel" role="tabpanel"></div>`;
    caja.querySelector('.cu-quien').append(ctx.boton(t('Cambiar cara o nombre'), 'cu-enlace', ctx.abrirFicha));
    caja.querySelector('.cu-pestanas').onclick = e => { const b = e.target.closest('[data-pestana]'); if (!b || b.dataset.pestana === actual) return; const antes = actual; actual = b.dataset.pestana; pestana(caja, ctx, actual, antes); };
    ctx.pintarCabecera(); pestana(caja, ctx, actual, actual);
  }
  const espera = caja => { caja.innerHTML = titulo(t('Mi cuenta')) + `<p class="cu-vacio">${esc(t('Cargando…'))}</p>`; };

  // el tabulador no sale de la ventana mientras está abierta: del último control pasa al primero, y al revés. Se escucha en toda la página porque al
  // repintar una vista desaparece el botón que tenía el foco
  function encierraFoco(ventana, abierta) {
    document.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || !abierta()) return;
      const l = [...ventana.querySelectorAll('button, a[href], input, select')].filter(x => x.offsetParent && !x.disabled);
      const borde = e.shiftKey ? l[0] : l[l.length - 1], foco = document.activeElement;
      if (foco !== borde && foco !== ventana && ventana.contains(foco)) return;
      e.preventDefault(); (e.shiftKey ? l[l.length - 1] : l[0]).focus();
    });
  }
  return Object.freeze({ fuera, ficha, dentro, espera, encierraFoco });
})();
