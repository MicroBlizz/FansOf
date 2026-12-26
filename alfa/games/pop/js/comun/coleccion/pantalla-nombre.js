// Fans of Pop · CAMBIAR TU NOMBRE desde MI PERFIL (tarea 782; Arkioner, 10-12-2026): el botón CAMBIAR NOMBRE del perfil (js/comun/coleccion/pantalla-perfil.js)
// abre esta ventana. El nombre es el de la cuenta, el mismo en todos los juegos y en la web (servidor/36-perfil.sql); se cambia gratis una vez cada 7 días
// (servidor/299): si aún no toca, el servidor dice desde qué día y aquí se enseña. Las reglas, sus avisos y el caso de uso son de core
// (core/js/cuenta/dominio/nombre.js, CUENTA_NOMBRE, y cuenta/aplicacion/nombre-casos.js, CUENTA_NOMBRE_CASOS; tarea 787); el nombre ya cambiado
// se le pasa a PP_MI (js/comun/coleccion/perfil-juego.js) para el panel y el VS.
// · ppNombreCambia(escrito): el caso de uso de core y, si dice que sí, apuntarlo en el perfil; { ok: true, nombre } o { ok: false, motivo, desde }.
// · Un invitado no tiene nombre de cuenta: se le explica y se le lleva a crearla (window.pedirCuenta); al volver se abre otra vez esta ventana.
// Tests en tests/pop/comun/coleccion/pantalla-nombre.test.mjs.
'use strict';
const ppNombreEsInvitado = () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && !!CUENTA.invitado;
const ppNombreAviso = r => tr(CUENTA_NOMBRE.aviso(r.motivo), { f: CUENTA_NOMBRE.cuando(r.desde, typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es') });
async function ppNombreCambia(escrito) {
  const r = await CUENTA_NOMBRE_CASOS.sesion.cambiar(escrito);
  if (r.ok) PP_MI.apuntaNombre(r.nombre);
  return r;
}
let ppNombreOcupado = false;
async function ppNombreGuarda(campo, aviso, boton) {
  if (ppNombreOcupado) return;
  ppNombreOcupado = true; boton.disabled = true; aviso.classList.remove('malo'); aviso.textContent = tr('Comprobando…');
  try {
    const r = await ppNombreCambia(campo.value);
    if (!r.ok) { play('deny'); aviso.textContent = ppNombreAviso(r); aviso.classList.add('malo'); return; }
    play('ppPremio'); ppFlota(tr('Ahora te llamas {n}', { n: r.nombre }), null, 'bajo', '#4fc964');
    if (campo.isConnected) ppVentanaPerfil();   // si mientras contestaba el servidor ya se fue de esta ventana, no se le lleva al perfil
  } finally { ppNombreOcupado = false; boton.disabled = false; }
}
// un invitado: explicación y el camino a crear la cuenta
function ppNombreInvitado(t) {
  const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = tr(CUENTA_NOMBRE.AVISOS.sin_cuenta); t.appendChild(p);
  t.appendChild(ppBoton(tr('CREAR CUENTA'), 'pp-btn', () => { ppCierra(); if (typeof window.pedirCuenta === 'function') window.pedirCuenta(CUENTA_NOMBRE.AVISOS.sin_cuenta, 'pop-nombre'); }));
}
function ppVentanaNombre() {
  const t = ppAbre(`<h2>${tr('Tu nombre')}</h2>`);
  t.classList.add('pp-perfil');
  ppBotonVolver(t, () => ppVentanaPerfil(), { tema: 'perfil' });
  if (ppNombreEsInvitado()) { ppNombreInvitado(t); return t; }
  const sub = document.createElement('p'); sub.className = 'pp-sub';
  sub.textContent = tr('Así te verán en los duelos, el ranking y tus amigos, en todos los juegos. Puedes cambiarlo gratis una vez cada {n} días.', { n: CUENTA_NOMBRE.DIAS });
  const campo = document.createElement('input');
  campo.className = 'pp-entrada pp-entrada-nombre'; campo.maxLength = CUENTA_NOMBRE.MAX; campo.value = PP_MI.nombreCuenta();
  campo.autocomplete = 'nickname'; campo.spellcheck = false; campo.setAttribute('aria-label', tr('Tu nombre'));
  const aviso = document.createElement('p'); aviso.className = 'pp-pf-nombre-aviso'; aviso.setAttribute('role', 'status');
  const boton = ppBoton(tr('GUARDAR'), 'pp-btn', () => ppNombreGuarda(campo, aviso, boton));
  campo.oninput = () => { if (aviso.classList.contains('malo')) { aviso.textContent = ''; aviso.classList.remove('malo'); } };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } };
  t.append(sub, campo, aviso, boton);
  return t;
}
// un invitado que crea la cuenta desde aquí vuelve a esta ventana
// (solo si sigue en la portada o el camino y sin otra ventana abierta, como la invitación de amigos; mientras, se pide el nombre de la cuenta nueva para el campo)
hook('cuenta-vuelta', d => {
  if (d !== 'pop-nombre') return;
  PP_MI.pideNombre();
  setTimeout(() => { if ((PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa') && $pp('#pp-modal').hidden) ppVentanaNombre(); }, 1500);
});
