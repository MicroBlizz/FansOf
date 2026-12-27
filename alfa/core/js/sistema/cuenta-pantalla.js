// Fans Of · CUENTA en la pantalla de Opciones: una fila que pone core en cualquier juego (encima de «Tu progreso»; en un juego ligero, window.filaCuenta).
// Invitado: guardar con email o entrar en una cuenta que ya existe. Con cuenta: cerrar sesión o borrarla. La lógica está en cuenta.js.
'use strict';
(() => {
  if (!CUENTA.activa) return;
  const ancla = document.getElementById('btn-export'), lista = ancla && ancla.closest('.opt-list');
  const fila = document.createElement('div'); fila.className = 'opt-row col'; fila.id = 'opt-cuenta';
  if (lista) lista.insertBefore(fila, ancla.closest('.opt-row'));
  else window.filaCuenta = fila;   // un juego ligero (core/js/sistema/ligero.js) no tiene esa lista: pone esta fila donde quiera en sus Opciones
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const boton = (texto, fn, peligro) => { const b = document.createElement('button'); b.className = 'btn-ghost ol' + (peligro ? ' danger' : ''); b.textContent = texto; b.onclick = () => { play('select'); fn(); }; return b; };
  const marcado = (accion, b) => { b.setAttribute('data-cuenta', accion); return b; };   // para que un juego pueda vestir cada uno (Pop)
  const fallo = e => toast(e && e.prueba ? e.message : tr('No ha salido bien: {m}', { m: (e && e.message) || '?' }));   // el invitado de prueba del panel DEV (ADR 227) lo dice tal cual

  // pide un email en la ventana de confirmación; ok recibe lo escrito
  function pedirEmail(titulo, texto, ok) {
    confirmBox(titulo, texto + '<br><br><input id="cuenta-email" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" style="width:100%;font-size:18px;padding:8px;border-radius:10px">', tr('ENVIAR'), () => {
      const v = (document.getElementById('cuenta-email').value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast(tr('Ese email no parece bien escrito')); return; }
      ok(v);
    });
    setTimeout(() => { const i = document.getElementById('cuenta-email'); if (i) i.focus(); }, 50);
  }
  const edad = () => tr('Para guardar tu cuenta tienes que tener 14 años o más. Si eres menor, pide a tu padre, madre o tutor que lo haga contigo.');

  const ponen = (...b) => b.filter(Boolean), base = location.pathname.replace(/games\/[^/]*\/.*$/, '');
  // los botones para guardar o entrar; los usan Opciones y la ventana «necesitas una cuenta» (con la misma lógica)
  function botonesInvitado() {
    return ponen(
      google && marcado('google', boton(tr('CONTINUAR CON GOOGLE'), () => confirmBox(tr('ENTRAR CON GOOGLE'), tr('Entrarás con tu cuenta de Google: si es nueva se crea sola, y si ya la tenías recuperas tu progreso.') + '<small>' + edad() + '</small>', tr('CONTINUAR'), () => CUENTA.entrarConGoogle().catch(fallo)))),
      marcado('email', boton(tr('GUARDAR CON EMAIL'), () => pedirEmail(tr('GUARDAR TU PROGRESO'), tr('Te mandaremos un enlace, sin contraseña. Al abrirlo, tu progreso queda guardado en tu cuenta.') + '<small>' + edad() + '</small>',
        e => CUENTA.guardarConEmail(e).then(() => { toast(tr('Mira tu correo y abre el enlace'), true); pintar(); }, fallo)))),
      marcado('entrar', boton(tr('YA TENGO CUENTA'), () => pedirEmail(tr('ENTRAR EN TU CUENTA'), tr('Te mandaremos un enlace para entrar. Si aquí también has jugado, después te preguntaremos con qué partida sigues.'),
        e => CUENTA.entrarConEmail(e).then(() => toast(tr('Mira tu correo y abre el enlace'), true), err => (/signups? not allowed|not found/i.test(err.message) ? toast(tr('No hay ninguna cuenta con ese email')) : fallo(err)))))));
  }
  // Ventana «necesitas una cuenta» para lo que solo va con cuenta (p. ej. PvP). `destino` es el nombre con el que el juego,
  // al volver con la cuenta ya vinculada, retoma lo que iba a hacer (hook 'cuenta-vuelta'). Devuelve false si no hace falta.
  // `textos` (opcional, ya en español; se traducen aquí): { titulo, cancelar } para cambiar el título y el botón de salir (tarea #155).
  window.pedirCuenta = (motivo, destino, textos = {}) => {
    if (!CUENTA.activa || !CUENTA.invitado) return false;
    try { if (destino && !CUENTA.invitadoPrueba.activo()) localStorage.setItem('fansof-tras-cuenta', destino + '|' + Date.now()); } catch (e) { /* sin memoria: no se retoma solo */ }
    confirmBox(tr(textos.titulo || 'NECESITAS UNA CUENTA'), esc(tr(motivo)) + '<small>' + tr('Sin contraseña: entras con Google o con un enlace al email. Tu progreso se queda en tu cuenta.') + ' ' + edad() + '</small><div id="cuenta-modal" class="row" style="flex-direction:column;gap:8px;margin-top:10px"></div>', null, null, tr(textos.cancelar || 'AHORA NO'));
    document.getElementById('cuenta-modal').append(...botonesInvitado());
    return true;
  };
  // entrada visible en el menú principal: junto a «Cómo se juega», mientras sigas como invitado
  const links = document.querySelector('.links'), enlace = links && document.createElement('button');
  if (enlace) { enlace.className = 'btn-link'; enlace.id = 'btn-cuenta-menu'; enlace.textContent = tr('Iniciar sesión / crear cuenta'); enlace.onclick = () => { play('select'); window.pedirCuenta('Con una cuenta guardas tu progreso, juegas en otros aparatos y entras en el PvP.'); }; links.prepend(enlace); }
  const entrada = () => { if (enlace) enlace.hidden = !CUENTA.invitado; };
  let google = false;   // se sabe al preguntar al servidor; hasta entonces no hay botón
  function pintar() {
    entrada();
    fila.innerHTML = ''; const span = document.createElement('span'), fila2 = document.createElement('div'); fila2.className = 'row';
    if (CUENTA.invitado) {
      span.innerHTML = '<b>' + tr('Cuenta') + '</b><br>' + (CUENTA.emailPendiente
        ? tr('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })
        : tr('Tu progreso se guarda como invitado, solo en este navegador. Guárdalo con tu email para no perderlo y jugar en otros aparatos.'));
      fila2.append(...botonesInvitado());
    } else {
      span.innerHTML = '<b>' + tr('Cuenta') + '</b><br>' + tr('Tu progreso se guarda en tu cuenta {e}: puedes jugar en cualquier aparato.', { e: '<b>' + esc(CUENTA.email) + '</b>' });
      fila2.append(
        boton(tr('CERRAR SESIÓN'), () => confirmBox(tr('¿CERRAR SESIÓN?'), tr('Tu progreso sigue en tu cuenta. Este aparato empieza una partida nueva de invitado; al volver a entrar, recuperas la tuya.'), tr('CERRAR SESIÓN'), () => CUENTA.cerrarSesion().then(() => { toast(tr('Sesión cerrada'), true); pintar(); }))),
        boton(tr('BORRAR CUENTA'), () => confirmBox(tr('¿BORRAR TU CUENTA?'), tr('Se borran tu cuenta y tus partidas en la nube, de todos los juegos. Lo que hay en este aparato se queda.') + '<small>' + tr('No se puede deshacer.') + '</small>', tr('BORRAR'), () => CUENTA.borrarCuenta().then(() => { toast(tr('Cuenta borrada'), true); pintar(); }, fallo)), true));
    }
    const leyes = document.createElement('small'); leyes.innerHTML = '<a href="' + base + 'privacidad/?idioma=' + IDIOMA.actual + '" target="_blank" rel="noopener">' + tr('Privacidad') + '</a> · <a href="' + base + 'condiciones/?idioma=' + IDIOMA.actual + '" target="_blank" rel="noopener">' + tr('Condiciones de uso') + '</a>';
    fila.append(span, fila2, leyes);
  }
  pintar();
  CUENTA.googleListo().then(v => { if (v) { google = true; pintar(); } });
  hook('cuenta', pintar);
  // al volver del enlace del email o de Google con la cuenta ya vinculada, el juego retoma lo que iba a hacer
  hook('cuenta', () => { if (CUENTA.invitado) return; let d = ''; try { const g = (localStorage.getItem('fansof-tras-cuenta') || '').split('|'); d = Date.now() - (+g[1] || 0) < 3600000 ? g[0] : '';   /* un destino de hace más de una hora (se cerró la ventana sin crear cuenta) ya no vale */ localStorage.removeItem('fansof-tras-cuenta'); } catch (e) { /* nada */ } if (d) setTimeout(() => fire('cuenta-vuelta', d), 300); });
})();
