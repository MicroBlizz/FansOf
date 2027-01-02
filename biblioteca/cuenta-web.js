// Fans Of · la CUENTA en la web de la librería (index.html de la raíz): entrar con Google o con un enlace al email y, dentro, la ventana MI CUENTA (tarea #299).
// Es la misma cuenta que usan los juegos (core/js/sistema/cuenta.js: el mismo navegador comparte la sesión), así que entrar aquí es entrar en todos.
// Sin contraseña. Un invitado (sin email) puede mirarlo todo; la cuenta hace falta para guardar favoritos en la nube y para votar (biblioteca/votos.js).
// MI CUENTA: qué vista toca (entrar, la ficha de nombre y cara, o dentro); las vistas son CUENTA_NUEVA (cuenta-nueva.js), con los guardados, los votos y el pase de
// cuenta-pestanas.js y los AJUSTES de cuenta-ajustes.js. Las reglas son CUENTA_PERFIL (cuenta-perfil.js) y los casos de uso CUENTA_WEB_CASOS (cuenta-casos.js);
// aquí se juntan con CUENTA de core (los puertos). Tu cara también sale en el menú (menu.js, pintaMenuCuenta) y se recuerda en este navegador
// ('fansof-cuenta-cara') para que el menú de las demás páginas la pinte sin preguntar al servidor.
// Expone window.abrirCuenta(motivo), window.conCuenta() y window.avisar(); avisa con 'cuenta-cambio' cuando se entra o se sale.
// La llevan la portada y /juegos/. Usa t() y esc() (textos-web.js), CUENTA, RUTA_WEB y JUEGOS_DATOS.
'use strict';
(() => {
  const base = RUTA_WEB('');
  const conCuenta = () => !!(CUENTA.activa && !CUENTA.invitado && CUENTA.email);
  window.conCuenta = conCuenta;

  // aviso corto abajo: lo usan también los favoritos y los votos
  let reloj = 0;
  window.avisar = (texto, bien) => {
    let a = document.getElementById('aviso-web');
    if (!a) { a = document.createElement('div'); a.id = 'aviso-web'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
    a.textContent = texto; a.className = 'on' + (bien ? ' bien' : ''); clearTimeout(reloj); reloj = setTimeout(() => { a.className = ''; }, 4500);
  };
  window.toast = (m, bien) => window.avisar(m, bien);   // cuenta.js avisa con toast() al volver del enlace del email

  // los casos de uso con CUENTA de core como puertos
  const casos = CUENTA_WEB_CASOS.crear({ caras: CARAS_CUENTA, reglas: CUENTA_PERFIL, servidor: {
    leer: () => CUENTA.rpc('perfil_leer', {}),
    ponerCara: id => CUENTA.rpc('perfil_poner_cara', { p_cara: id }),
    ponerNombre: n => CUENTA.ponNombre(n),
    misDatos: () => CUENTA.rpc('mis_datos', {}),
    cambiarEmail: e => CUENTA.guardarConEmail(e),   // PUT /auth/v1/user con el email: Supabase manda el enlace de confirmación al nuevo
    emailPuede: () => CUENTA.rpc('cuenta_email_puede', {}),
    cerrar: alcance => CUENTA.cerrarSesion(alcance),
    borrar: () => CUENTA.borrarCuenta(),
    partidas: () => CUENTA.misPartidas(),
  } });
  const juegos = () => JUEGOS_DATOS.lista();   // promesa: si el catálogo no llega, lo dice quien pinta
  const aviso = r => t(CUENTA_PERFIL.aviso(r.motivo), { m: r.mensaje || '?', f: CUENTA_NOMBRE.cuando(r.desde, IDIOMA.actual) });   // f: desde cuándo, con 'nombre_espera' o 'email_espera'

  // ---------- la cara del menú, recordada en este navegador para las demás páginas ----------
  const CARA_GUARDADA = 'fansof-cuenta-cara';
  let perfilListo = false;
  function caraGuardada() {
    try { const c = JSON.parse(localStorage.getItem(CARA_GUARDADA) || 'null'); return c && c.usuario === CUENTA.usuario && c.src ? (/^https?:/.test(c.src) ? c.src : base + c.src) : ''; } catch (e) { return ''; }
  }
  function recordarCara(vista) {
    try {
      if (vista.tipo === 'cara') localStorage.setItem(CARA_GUARDADA, JSON.stringify({ usuario: CUENTA.usuario, src: CARAS_CUENTA.ruta(vista.id) }));
      else localStorage.removeItem(CARA_GUARDADA);
    } catch (e) { /* sin almacenamiento: el menú de las demás páginas enseña la foto de Google, como antes */ }
  }
  const caraVisible = () => CUENTA_PERFIL.caraVisible({ cara: casos.perfil().cara, foto: CUENTA.foto }, CARAS_CUENTA, base);
  function pintarMenu() {
    const con = conCuenta(), vista = caraVisible();
    const imagen = !con ? '' : (perfilListo ? (vista.tipo === 'defecto' ? '' : vista.src) : (caraGuardada() || CUENTA.foto));
    window.pintaMenuCuenta(con, imagen, con ? t('Mi cuenta') : t('Entrar'));
  }
  // el perfil ha llegado o ha cambiado: el menú, lo recordado y la cabecera
  function alCambiarPerfil() {
    perfilListo = true; recordarCara(caraVisible()); pintarMenu(); pintarCabecera();
  }
  // los guardados de la cuenta, para MIS JUEGOS; en /juegos/ ya los trae votos.js
  function traerGuardados() {
    if (typeof VOTOS_WEB !== 'undefined') return;
    juegos().then(l => MIS_VOTOS.sincroniza((f, x) => CUENTA.rpc(f, x), id => l.some(j => j.tarjeta === id)))
      .then(() => document.dispatchEvent(new CustomEvent('votos:cambio')), e => console.warn('Mi cuenta: no han llegado tus guardados', e));
  }
  async function cargarPerfil() {
    if (!conCuenta()) { casos.olvidar(); perfilListo = false; pintarMenu(); return; }
    const r = await casos.cargar();
    if (r.ok) { alCambiarPerfil(); traerGuardados(); }   // sin red se queda lo de antes (el menú con la cara recordada)
    return r;
  }

  // ---------- la ventana ----------
  const menu = document.getElementById('m-cuenta');
  const modal = document.createElement('div');
  modal.className = 'cuenta-fondo'; modal.hidden = true;
  modal.innerHTML = '<div class="cuenta-caja cuenta-nueva" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="cuenta-titulo"><button type="button" class="nov-x ol" aria-label="Cerrar" data-x>✕</button><div id="cuenta-cuerpo"></div></div>';
  document.body.appendChild(modal);
  const caja = modal.querySelector('.cuenta-caja'), cuerpo = modal.querySelector('#cuenta-cuerpo');
  CUENTA_NUEVA.encierraFoco(caja, () => !modal.hidden);
  let abridor = null;   // quién abrió la ventana: al cerrarla recupera el foco
  const cerrar = () => { modal.hidden = true; if (abridor) { abridor.focus(); abridor = null; } if (!document.getElementById('ficha') || document.getElementById('ficha').hidden) document.body.style.overflow = ''; };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-x]')) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) { cerrar(); e.stopImmediatePropagation(); } }, true);

  const fallo = e => window.avisar(e && e.prueba ? e.message : t('No ha salido bien: {m}', { m: (e && e.message) || '?' }));   // el invitado de prueba del panel DEV (ADR 227) lo dice tal cual
  const leyes = () => `<small class="cuenta-leyes"><a href="${base}privacidad/?idioma=${IDIOMA.actual}" target="_blank" rel="noopener">${esc(t('Privacidad'))}</a> · <a href="${base}condiciones/?idioma=${IDIOMA.actual}" target="_blank" rel="noopener">${esc(t('Condiciones de uso'))}</a></small>`;
  const boton = (texto, clase, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.textContent = texto; b.onclick = fn; return b; };
  // un solo botón para el email: si ya hay cuenta con él, entra; si no, la crea (guardando también lo del invitado de este navegador)
  async function enviarEnlace(email) {
    try { await CUENTA.entrarConEmail(email); } catch (err) {
      if (!/signups? not allowed|not found/i.test(err.message)) throw err;
      await CUENTA.guardarConEmail(email);
    }
  }
  const googleListo = CUENTA.activa ? CUENTA.googleListo() : Promise.resolve(false);

  // tras salir o borrar la cuenta: todo vuelve a «Entrar»
  function salir(texto) {
    window.avisar(texto, true); casos.olvidar(); perfilListo = false; recordarCara({ tipo: 'defecto' });
    pintarMenu(); document.dispatchEvent(new CustomEvent('cuenta-cambio')); cerrar();
  }
  // lo que reciben las pestañas
  const ctx = { casos, juegos, base, aviso, fallo, boton, leyes, alCambiarPerfil, salir, enviarEnlace, abrirFicha: () => abrirFicha(), googleListo: () => googleListo, pintarCabecera: () => pintarCabecera() };

  function pintarCabecera() {
    const cab = cuerpo.querySelector('.cu-cab'); if (!cab) return;
    const p = casos.perfil(), vista = caraVisible();
    const img = cab.querySelector('.cu-cara');
    img.onerror = () => { const d = CARAS_CUENTA.ruta(CUENTA_PERFIL.CARA_POR_DEFECTO); if (!img.src.endsWith(d)) img.src = base + d; };   // la foto de Google que no carga
    img.src = vista.src; img.referrerPolicy = vista.tipo === 'foto' ? 'no-referrer' : '';
    img.alt = vista.tipo === 'cara' ? CUENTA_PERFIL.nombrePersonaje(vista.id, CARAS_CUENTA) : '';
    cab.querySelector('h3').textContent = p.nombre || t('Aún sin nombre');
  }

  // ---------- qué vista toca ----------
  function ver(vista) {
    caja.classList.toggle('cuenta-dentro', vista === 'dentro'); caja.scrollTop = 0;
    if (vista === 'ficha') CUENTA_NUEVA.ficha(cuerpo, ctx, () => ver('dentro')); else CUENTA_NUEVA[vista](cuerpo, ctx);
    caja.focus({ preventScroll: true });
  }
  function verFuera(motivo) { caja.classList.remove('cuenta-dentro'); CUENTA_NUEVA.fuera(cuerpo, ctx, motivo); caja.focus({ preventScroll: true }); }
  // el perfil, pidiéndolo si aún no ha llegado; avisa y dice false si no se puede leer: sin él no se sabe si la cuenta tiene nombre
  async function tenerPerfil() {
    if (perfilListo) return true;
    const r = await cargarPerfil();
    if (r && !r.ok) window.avisar(aviso(r));
    return perfilListo;
  }
  async function abrirFicha() { if (await tenerPerfil() && !modal.hidden) ver('ficha'); }
  async function abrir(motivo) {
    if (modal.hidden) abridor = document.activeElement;
    modal.hidden = false; document.body.style.overflow = 'hidden';
    if (!conCuenta()) { verFuera(motivo); return; }
    if (!perfilListo) ver('espera');
    const hay = await tenerPerfil();
    if (modal.hidden) return;
    if (!conCuenta()) verFuera(motivo);   // la sesión había caducado y se ha sabido al pedir el perfil
    else ver(!hay || casos.perfil().nombre ? 'dentro' : 'ficha');
  }

  window.abrirCuenta = motivo => { abrir(motivo); };
  menu.onclick = e => { e.preventDefault(); window.abrirCuenta(); };
  pintarMenu();
  if (location.hash === '#cuenta') { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => window.abrirCuenta(), 300); }   // venías de otra página de la web con «Entrar»
  cargarPerfil();
  document.addEventListener('cuenta-cambio', () => { if (conCuenta() !== perfilListo) cargarPerfil(); });
  // al volver del enlace del email la sesión llega en la dirección: cuenta.js la lee al cargar la página, un momento después
  window.addEventListener('load', () => setTimeout(() => { pintarMenu(); document.dispatchEvent(new CustomEvent('cuenta-cambio')); }, 1500));
})();
