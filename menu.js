// Fans Of · MENÚ de las páginas de la web (portada, lore, privacidad, condiciones, borrar la cuenta, energía, prueba cerrada en Android y apóyanos): UNA sola fuente, para que sea el mismo en todas.
// Se pone en cada página justo donde va el menú, detrás de idioma-web.js:  <script src="menu.js" data-base="" data-core="1" data-pagina="lore"></script>
//   data-base: '' en la portada y '../' en las demás · data-pagina: la que resalta · data-core="1": la página traduce con core (portada y lore).
// Pinta, de forma síncrona (lo que venga después ya lo encuentra):
//   · el <nav class="menu"> de arriba, con «Entrar» / «Mi cuenta» (con tu cara de la cuenta o tu foto de Google) y los idiomas. En la portada la cuenta la llevan
//     biblioteca/cuenta-web.js y votos.js; en las demás se lee la sesión guardada ('fansof-cuenta') solo para pintar el botón, y al pulsarlo se va a la portada (#cuenta);
//   · las piezas de «Arcade nocturno» (clase «pn», ADR 128 y 135): el logo del menú, el enlace «Apóyanos» (tarea #291) y la barra de abajo del móvil;
//   · «Tablero» (tarea #300): el atajo a gestion/?seccion=tablero, SOLO con el rol admin (CUENTA.roles, que en la portada se carga después de este archivo:
//     se mira al terminar de leer la página y cada vez que cambian los roles). Va en el menú de arriba y, en el móvil, al final de la hoja de «Más». Sin la cuenta de core
//     (las páginas que no la cargan), sin sesión, sin rol o sin red no sale nada.
// El aspecto, todo en estilo/web.css. Novedades abre su ventana en la portada (#novedades).
// Idioma: con core lo cambia él (NUCLEO.elegirIdioma, lo engancha la página); sin core se avisa a window.pagIdioma(v) y los nombres salen de la lista de abajo.
'use strict';
(() => {
  const s = document.currentScript, b = s.dataset.base || '', pagina = s.dataset.pagina || '', conCore = s.dataset.core === '1';
  // LA WEB NUEVA (tarea 1076, ADR 496): menú corto y barra de abajo también en tablet. De momento solo en la alfa (en local, abriéndola por /alfa/); la clase la leen el estilo, el pie y la portada
  const nueva = /\/alfa\//.test(location.pathname);
  if (nueva) document.documentElement.classList.add('web-nueva');
  const EN = { Inicio: 'Home', Novedades: 'News', Biblioteca: 'Library', Lore: 'Lore', Privacidad: 'Privacy', Condiciones: 'Terms', Entrar: 'Log in', 'Mi cuenta': 'My account',
    Juegos: 'Games', Votar: 'Vote', Accesos: 'Shortcuts', 'Apóyanos': 'Support us', Tablero: 'Board', 'Probar en Android': 'Test on Android', 'Más': 'More' };
  const en = IDIOMA_WEB.elegido() === 'en';
  const t = x => (en && !conCore && EN[x]) || x;   // con core lo traduce la propia página
  const ICONOS = {   // trazos sencillos con el contorno de Fans Of: nada de emojis
    inicio: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    juegos: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    votar: '<path d="M12 20V4M5 11l7-7 7 7"/>',
    novedades: '<path d="M4 5h16M4 12h16M4 19h10"/>',
    lore: '<path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z"/>',
    cuenta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    mas: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    beta: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18h3"/>',
    apoyanos: '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z"/>',
    privacidad: '<path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/>',
    condiciones: '<path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 12h6M9 16h6"/>',
    tablero: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
  };
  const icono = n => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONOS[n]}</svg>`;
  const a = (href, txt, extra = '', id = '') => `<a href="${href}"${id ? ` id="${id}"` : ''}${extra}>${t(txt)}</a>`;
  const on = p => (pagina === p ? ' class="on" aria-current="page"' : '');   // la portada es la página '' y marca «Inicio»
  const deBarra = (href, n, txt, extra = '') => `<a href="${href}"${extra} data-pn="${n}">${icono(n)}<span>${t(txt)}</span></a>`;

  const IDIOMAS = '<span class="idiomas"><a href="#" data-idioma="es" translate="no">ES</a> · <a href="#" data-idioma="en" translate="no">EN</a> · <a href="#" data-idioma="">Auto</a></span>';
  const arriba = '<nav class="menu" aria-label="Menú">\n  '
    + `<a class="pn pn-logo ol" href="${b}#inicio" translate="no">FANS OF</a>`
    + (nueva ? a(b + '#biblioteca', 'Juegos') : a(b + '#inicio', 'Inicio', on(''))) + a(b + '#novedades', 'Novedades', '', 'abrir-novedades') + (nueva ? '' : a(b + '#biblioteca', 'Biblioteca'))
    + a(b + 'lore/', 'Lore', on('lore'))
    + (nueva ? '' : a(b + 'privacidad/', 'Privacidad', on('privacidad')) + a(b + 'condiciones/', 'Condiciones', on('condiciones')) + a(b + 'beta/', 'Probar en Android', on('beta')))
    + `<a class="pn pn-apoya${pagina === 'apoyanos' ? ' on" aria-current="page' : ''}" href="${b}apoyanos/">${t('Apóyanos')}</a>`
    + '\n  <a href="' + b + '#cuenta" id="m-cuenta" class="m-cuenta">' + t('Entrar') + '</a>'
    + '\n  ' + IDIOMAS + '\n</nav>';
  // la barra de abajo del móvil: cuatro accesos y «Más», que abre una hoja con los secundarios (y «Tablero» para admins). En la portada,
  // «Votar» y «Novedades» las afina biblioteca/portada-nueva.js (el bloque de votar, la ventana)
  const deHoja = (href, n, txt) => `<a href="${href}"${on(n)} data-hoja>${icono(n)}<span>${t(txt)}</span></a>`;
  // la primera fila es la cuenta («Entrar» / «Mi cuenta», el mismo texto que el botón de arriba: lo pone pintaMenuCuenta)
  const hoja = `<div class="pn-mas" id="pn-mas" hidden><a href="${b}#cuenta" data-hoja data-hoja-cuenta>${icono('cuenta')}<span>${t('Entrar')}</span></a>${deHoja(b + 'apoyanos/', 'apoyanos', 'Apóyanos')}${deHoja(b + 'lore/', 'lore', 'Lore')}`
    + `${deHoja(b + 'beta/', 'beta', 'Probar en Android')}${deHoja(b + 'privacidad/', 'privacidad', 'Privacidad')}${deHoja(b + 'condiciones/', 'condiciones', 'Condiciones')}${nueva ? IDIOMAS : ''}</div>`;   // en el móvil el idioma se elige en la hoja: arriba no cabe
  const abajo = `<nav class="pn pn-barra" aria-label="${t('Accesos')}">`
    + deBarra(b + '#inicio', 'inicio', 'Inicio', on('')) + deBarra(b + '#biblioteca', 'juegos', 'Juegos') + deBarra(b + '#catalogo', 'votar', 'Votar')
    + deBarra(b + '#novedades', 'novedades', 'Novedades')
    + `<button type="button" data-pn="mas"${hoja.includes('class="on"') ? ' class="on"' : ''} aria-expanded="false" aria-controls="pn-mas">${icono('mas')}<span>${t('Más')}</span></button>${hoja}</nav>`;
  s.insertAdjacentHTML('beforebegin', arriba + '\n' + abajo);

  const cta = document.getElementById('m-cuenta'), ctaHoja = document.querySelector('[data-hoja-cuenta]');
  // con: ¿hay cuenta con email?; foto: la cara elegida (biblioteca/caras/…, con la base de la página delante; tarea #299), la de Google (https) o '';
  // texto: ya traducido. La foto va sin referrer (Google no sabe de qué página viene) y la imagen se quita sola si no carga.
  const CARA = /^(\.\.\/)*biblioteca\/caras\/[a-z0-9_-]+\/[a-z0-9_-]+\.png$/;
  window.pintaMenuCuenta = (con, foto, texto) => {
    cta.textContent = ''; cta.classList.toggle('dentro', !!con);
    const https = /^https:\/\//.test(foto || '');
    if (con && (https || CARA.test(foto || ''))) { const im = document.createElement('img'); im.className = 'm-foto'; im.alt = ''; if (https) im.referrerPolicy = 'no-referrer'; im.src = foto; im.onerror = () => im.remove(); cta.append(im); }
    const tx = document.createElement('span'); tx.className = 'm-texto'; tx.textContent = texto; cta.append(tx);   // en su caja, para centrarlo a la vista (web.css)
    if (ctaHoja) ctaHoja.lastChild.textContent = texto;
  };
  const lee = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const ses = lee('fansof-cuenta'), con = !!(ses && ses.invitado === false && ses.email);
  // la cara que eligió esta cuenta en Mi cuenta (la recuerda biblioteca/cuenta-web.js; la ruta va desde la raíz de la web)
  const caraRecordada = () => { const c = lee('fansof-cuenta-cara'); return c && c.usuario && c.usuario === ses.usuario && CARA.test(c.src || '') ? b + c.src : ''; };
  window.pintaMenuCuenta(con, con ? (caraRecordada() || ses.foto) : '', t(con ? 'Mi cuenta' : 'Entrar'));
  cta.addEventListener('click', e => { if (window.abrirCuenta) return; e.preventDefault(); location.href = b + '#cuenta'; });   // en la portada lo gestiona cuenta-web.js
  if (ctaHoja) ctaHoja.addEventListener('click', e => { if (!window.abrirCuenta) return; e.preventDefault(); window.abrirCuenta(); });   // en la portada abre la ventana; en las demás va a la portada (#cuenta)
  // «Tablero», solo para admins: se pone o se quita según CUENTA.roles.tiene('admin')
  const TABLERO = b + 'gestion/?seccion=tablero';
  function ponTablero(si) {
    const hay = [...document.querySelectorAll('[data-tablero]')];
    if (si === (hay.length > 0)) return;
    if (!si) { hay.forEach(x => x.remove()); return; }
    cta.insertAdjacentHTML('beforebegin', `<a class="m-tablero" href="${TABLERO}" data-tablero>${t('Tablero')}</a>`);
    const panel = document.getElementById('pn-mas');   // en el móvil, al final de la hoja de «Más»
    if (panel) panel.insertAdjacentHTML('beforeend', `<a href="${TABLERO}" data-tablero data-hoja>${icono('tablero')}<span>${t('Tablero')}</span></a>`);
  }
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof CUENTA === 'undefined' || !CUENTA.roles) return;   // página sin la cuenta de core: sin atajo
    const mira = () => ponTablero(CUENTA.roles.tiene('admin'));   // lo recordado (vale sin red); un invitado o sin sesión no tiene roles
    mira();
    if (typeof hook === 'function') hook('roles', mira);          // otro que pregunte (Mi cuenta) también lo pone al día
    if (!CUENTA.invitadoDeVerdad) CUENTA.roles.refrescar(['admin']).then(mira, () => { /* sin red: vale lo recordado */ });
  });
  // la hoja de «Más»: se abre y cierra con el botón, y se cierra al tocar fuera, al seguir un enlace y con Escape
  const masBoton = document.querySelector('nav.pn-barra [data-pn="mas"]'), masHoja = document.getElementById('pn-mas');
  const hojaAbierta = () => !masHoja.hidden;
  function ponHoja(abierta) { masHoja.hidden = !abierta; masBoton.setAttribute('aria-expanded', String(abierta)); }
  // qué pasa con la hoja tras un toque (puro): en el botón alterna; en un enlace de la hoja se cierra; fuera de la hoja se cierra; en el resto de la hoja sigue
  const hojaToque = (abierta, enBoton, enHoja, enEnlace) => (enBoton ? !abierta : abierta && enHoja && !enEnlace);
  document.addEventListener('click', e => {
    const x = e.target, enBoton = masBoton.contains(x), enHoja = masHoja.contains(x);
    ponHoja(hojaToque(hojaAbierta(), enBoton, enHoja, enHoja && !!x.closest('a')));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && hojaAbierta()) { ponHoja(false); masBoton.focus(); } });
  for (const x of document.querySelectorAll('nav [data-idioma]')) x.addEventListener('click', e => {
    e.preventDefault(); if (conCore) return;   // la portada y lore lo hacen con core (NUCLEO.elegirIdioma)
    const idioma = IDIOMA_WEB.elegir(x.dataset.idioma);
    if (window.pagIdioma) window.pagIdioma(idioma); else location.reload();
  });
})();
