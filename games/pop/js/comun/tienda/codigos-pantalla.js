// Fans of Pop · CÓDIGO REGALO: la ventana (tarea 118, ADR 380). Se abre desde OPCIONES → CUENTA → CÓDIGO REGALO (js/comun/pantallas/opciones-pantalla.js).
// El canje lo hace core (CODIGOS.canjear, core/js/sistema/codigos.js) y lo da el servidor (servidor/291 y 292); aquí solo se pinta:
// · un campo para el código (se limpia mientras se escribe), CANJEAR y un aviso con el error en español (CODIGOS.textoError, traducido con tr());
// · un invitado no canjea: se le explica y se le lleva a crear la cuenta con la ventana de core (window.pedirCuenta); al volver con la cuenta lista
//   se abre otra vez esta ventana (hook 'cuenta-vuelta');
// · al canjear bien: lo recibido con los iconos de Pop (perlas, regalo del perfil, infinitos de probador), el sonido y el texto flotante de premio de siempre,
//   el saldo de perlas al día (PP_SRV.arranca) y, si hay infinitos de probador, su revisión (ppProbadorRevisa, js/comun/tienda/probador-juego.js).
// (un error del servidor deja el aviso en rojo; un campo sin escribir no llama al servidor: CODIGOS.canjear contesta «vacio».)
// Tests en tests/pop/comun/tienda/codigos-pantalla.test.mjs.
'use strict';
const PP_CODIGO_JUEGO = 'pop';
// lo recibido, en HTML: `r` es el resultado de CODIGOS.canjear ({ premio, dado })
function ppCodigoDadoHtml(r) {
  const dado = r.dado || {}, premio = r.premio || {}, h = [];
  if (dado.gemas > 0) h.push(`<p class="pp-premio">${ppPerlasHtml(dado.gemas, 36)}</p>`);
  const nuevos = Array.isArray(dado.articulos) ? dado.articulos.length : 0, repetidos = Array.isArray(dado.repetidos) ? dado.repetidos.length : 0;
  if (nuevos) h.push(`<p class="pp-sub"><b>${nuevos > 1 ? tr('{n} regalos para tu perfil', { n: nuevos }) : tr('Regalo para tu perfil')}</b></p>`);
  if (repetidos) h.push(`<p class="pp-sub">${tr('Ya tenías este regalo.')}</p>`);
  if (premio.infinitos_probador === true) h.push(`<div class="pp-cofre">${ppIcono('i-infinito', 72, '#ff4a6a')}</div><p class="pp-sub"><b>${tr('Corazones infinitos hasta el lanzamiento')}</b></p>`);
  return `<div class="pp-cod-dado">${h.join('')}</div>`;
}
// un invitado: explicación y el camino a crear la cuenta
function ppCodigoInvitado(t) {
  const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = tr(CODIGOS.textoError('invitado')); t.appendChild(p);
  t.appendChild(ppBoton(tr('CREAR CUENTA'), 'pp-btn', () => { ppCierra(); if (typeof window.pedirCuenta === 'function') window.pedirCuenta(CODIGOS.textoError('invitado'), 'pop-codigo'); }));
}
const ppCodigoEsInvitado = () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && !!CUENTA.invitado;
let ppCodigoOcupado = false;
// lo que pasa al contestar el servidor: error al aviso, o lo recibido en la ventana
function ppCodigoResultado(t, r, aviso, campo, caja) {
  if (!r.ok) {
    play('deny');
    if (r.error === 'invitado') { t.innerHTML = `<h2>${tr('Código regalo')}</h2>`; ppBotonVolver(t, ppOpciones, { tema: 'opciones' }); ppCodigoInvitado(t); return; }
    if (r.error === 'ya_usado') ppProbadorRevisa();   // por si el canje de antes sí llegó al servidor y la respuesta se perdió
    aviso.textContent = tr(CODIGOS.textoError(r.error)); aviso.classList.add('malo'); return;
  }
  play('ppPremio'); ppFlota(tr('¡Código canjeado!'), null, 'bajo', '#4fc964');
  campo.value = ''; aviso.textContent = ''; aviso.classList.remove('malo');
  caja.innerHTML = ppCodigoDadoHtml(r);
  PP_SRV.arranca();   // el saldo de perlas (y lo del perfil) al día
  if (r.premio && r.premio.infinitos_probador === true) ppProbadorRevisa();   // enciende los infinitos y repinta los corazones
}
async function ppCodigoCanjea(t, campo, aviso, boton, caja) {
  if (ppCodigoOcupado) return;
  ppCodigoOcupado = true; boton.disabled = true; aviso.classList.remove('malo'); aviso.textContent = tr('Comprobando…'); caja.innerHTML = '';
  try { ppCodigoResultado(t, await CODIGOS.canjear(PP_CODIGO_JUEGO, campo.value), aviso, campo, caja); }
  finally { ppCodigoOcupado = false; boton.disabled = false; }
}
// abre la ventana; `texto`: un código ya escrito (al volver de crear la cuenta no hace falta)
function ppCodigoAbre(texto = '') {
  const t = ppAbre(`<h2>${tr('Código regalo')}</h2>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
  if (ppCodigoEsInvitado()) { ppCodigoInvitado(t); return t; }
  const sub = document.createElement('p'); sub.className = 'pp-sub'; sub.textContent = tr('Escribe aquí el código que has visto en nuestras redes.'); t.appendChild(sub);
  const campo = document.createElement('input');
  campo.className = 'pp-entrada pp-entrada-codigo'; campo.maxLength = CODIGOS.MAX; campo.value = CODIGOS.limpio(texto);
  campo.autocomplete = 'off'; campo.spellcheck = false; campo.setAttribute('autocapitalize', 'characters'); campo.setAttribute('aria-label', tr('Código regalo'));
  const aviso = document.createElement('p'); aviso.className = 'pp-cod-aviso'; aviso.setAttribute('role', 'status');
  const caja = document.createElement('div');   // lo recibido
  const boton = ppBoton(tr('CANJEAR'), 'pp-btn', () => ppCodigoCanjea(t, campo, aviso, boton, caja));
  campo.oninput = () => { const v = CODIGOS.limpio(campo.value); if (v !== campo.value) campo.value = v; if (aviso.classList.contains('malo')) { aviso.textContent = ''; aviso.classList.remove('malo'); } };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } };
  t.append(campo, aviso, caja, boton);
  return t;
}
// un invitado que crea la cuenta desde aquí vuelve a esta ventana
hook('cuenta-vuelta', d => { if (d === 'pop-codigo') setTimeout(() => ppCodigoAbre(), 1500); });
