// Fans of Pop · CAMBIAR TU NOMBRE desde MI PERFIL (tarea 782; Arkioner, 10-12-2026): el botón CAMBIAR NOMBRE del perfil (js/comun/coleccion/pantalla-perfil.js)
// abre esta ventana. El nombre es el de la cuenta, el mismo en todos los juegos y en la web (servidor/36-perfil.sql); se cambia gratis una vez cada 7 días
// (servidor/299): si aún no toca, el servidor dice desde qué día y aquí se enseña. Las reglas (limpiar y traducir lo que contesta) son de core
// (core/js/cuenta/dominio/nombre.js, CUENTA_NOMBRE); el nombre ya cambiado se le pasa a PP_MI (js/comun/coleccion/perfil-juego.js) para el panel y el VS.
// · ppNombreCambia(escrito): el caso de uso; { ok: true, nombre } o { ok: false, motivo, desde }.
// · Un invitado no tiene nombre de cuenta: se le explica y se le lleva a crearla (window.pedirCuenta); al volver se abre otra vez esta ventana.
// Tests en tests/pop/comun/coleccion/pantalla-nombre.test.mjs.
'use strict';
const PP_NOMBRE_AVISOS = {
  nombre_corto: 'Tiene que tener al menos 3 letras o números.',
  nombre_no_vale: 'Ese nombre no está permitido. Prueba con otro.',
  nombre_espera: 'Ya te cambiaste el nombre hace poco: podrás cambiarlo otra vez el {f}.',
  sin_cuenta: 'Para cambiar tu nombre hace falta una cuenta.',
  no_disponible: 'Esto todavía no está disponible. Vuelve a probar en un rato.',
  red: 'Sin conexión: prueba otra vez en un rato',
};
const ppNombreHayCuenta = () => typeof CUENTA !== 'undefined' && !!CUENTA.activa;
const ppNombreEsInvitado = () => ppNombreHayCuenta() && !!CUENTA.invitado;
const ppNombreAviso = r => tr(PP_NOMBRE_AVISOS[r.motivo] || PP_NOMBRE_AVISOS.red, { f: CUENTA_NOMBRE.cuando(r.desde, typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es') });
// el caso de uso: limpiar, pedírselo al servidor y, si dice que sí, apuntarlo en el perfil
async function ppNombreCambia(escrito) {
  const n = CUENTA_NOMBRE.limpiar(escrito);
  if (!n.ok) return { ok: false, motivo: n.motivo, desde: '' };
  if (!ppNombreHayCuenta()) return { ok: false, motivo: 'red', desde: '' };
  if (ppNombreEsInvitado()) return { ok: false, motivo: 'sin_cuenta', desde: '' };
  try {
    const r = await CUENTA.ponNombre(n.valor), nombre = (r && typeof r.nombre === 'string' && r.nombre) || n.valor;
    PP_MI.apuntaNombre(nombre);
    return { ok: true, nombre };
  } catch (e) { return { ok: false, ...CUENTA_NOMBRE.motivo(e && e.message) }; }
}
let ppNombreOcupado = false;
async function ppNombreGuarda(campo, aviso, boton) {
  if (ppNombreOcupado) return;
  ppNombreOcupado = true; boton.disabled = true; aviso.classList.remove('malo'); aviso.textContent = tr('Comprobando…');
  try {
    const r = await ppNombreCambia(campo.value);
    if (!r.ok) { play('deny'); aviso.textContent = ppNombreAviso(r); aviso.classList.add('malo'); return; }
    play('ppPremio'); ppFlota(tr('Ahora te llamas {n}', { n: r.nombre }), 270, 300, '#4fc964');
    if (campo.isConnected) ppVentanaPerfil();   // si mientras contestaba el servidor ya se fue de esta ventana, no se le lleva al perfil
  } finally { ppNombreOcupado = false; boton.disabled = false; }
}
// un invitado: explicación y el camino a crear la cuenta
function ppNombreInvitado(t) {
  const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = tr(PP_NOMBRE_AVISOS.sin_cuenta); t.appendChild(p);
  t.appendChild(ppBoton(tr('CREAR CUENTA'), 'pp-btn', () => { ppCierra(); if (typeof window.pedirCuenta === 'function') window.pedirCuenta(PP_NOMBRE_AVISOS.sin_cuenta, 'pop-nombre'); }));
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
