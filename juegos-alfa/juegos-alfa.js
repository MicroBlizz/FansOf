// Fans Of · JUEGOS EN ALFA (/juegos-alfa/, tarea 925): la copia de pruebas, con la versión de cada juego y su enlace. Solo para cuentas con el rol «alfa» (servidor/34-alfa-roles.sql):
// a los demás se les dice que es para probadores y nada más. La lista es alfa/actual.json, que escribe la Action alfa.yml. Se llega desde Mi cuenta → Ajustes.
'use strict';
(() => {
  const intro = document.getElementById('ja-intro'), lista = document.getElementById('ja-lista');
  const alfa = NUCLEO.alfa ? '../' : '../alfa/';   // dentro de la propia copia de pruebas, sus juegos están al lado
  const di = texto => { intro.textContent = t(texto); lista.replaceChildren(); };
  const pinta = a => {
    const fecha = a.fecha ? new Date(a.fecha).toLocaleString(NUCLEO.idioma) : '';
    intro.innerHTML = `${esc(t('Copia de pruebas con lo último de main.'))} <b>${esc(a.hash || '')}</b> · ${esc(fecha)}<br>${esc(a.mensaje || '')}`;
    lista.innerHTML = Object.entries(a.juegos || {}).map(([j, v]) => `<a href="${alfa}games/${esc(j)}/"><b>${esc(j)}</b><span>${esc(v)}</span></a>`).join('');
  };
  async function mira() {
    if (CUENTA.invitado || !CUENTA.activa) { di('Solo para probadores. Entra con tu cuenta de probador en la portada.'); return; }
    const pregunta = CUENTA.roles.vigente() ? { ok: true } : await CUENTA.roles.refrescar(['alfa']);   // lo recordado vale unas horas (y sin red, también)
    if (!pregunta.ok && !CUENTA.roles.tiene('alfa')) { console.warn('juegos en alfa: no se ha podido preguntar el rol', pregunta); di('No se ha podido comprobar tu acceso a la copia de pruebas. Revisa la conexión y recarga.'); return; }
    if (!CUENTA.roles.tiene('alfa')) { di('Esta cuenta no tiene acceso a la copia de pruebas. Pídelo a Microblizz.'); return; }
    const r = await fetch(alfa + 'actual.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('actual.json: ' + r.status);
    pinta(await r.json());
  }
  const intenta = () => mira().catch(e => { console.error('juegos en alfa', e); di('No hemos podido traer los juegos. Recarga la página.'); });
  document.addEventListener('cuenta-cambio', intenta);
  PUERTA_CARGA.alCodigo(intenta);
})();
