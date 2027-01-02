// Fans Of · MI CUENTA de la web · lo de MIS JUEGOS que no es SEGUIR JUGANDO (pantalla, tarea #299): tus guardados y tus votos de hoy como enlaces
// (los da biblioteca/votos.js, VOTOS_WEB) y el caos primordial ilimitado. Lo pinta biblioteca/cuenta-nueva.js con el ctx de cuenta-web.js.
// Usa t(), esc(), CUENTA y CUENTA_PERFIL.
'use strict';
const CUENTA_PESTANAS = (() => {
  const sub = texto => `<h4 class="cuenta-sub ol">${esc(t(texto))}</h4>`;
  const enlace = (j, extra = '') => `<li><a href="${esc(j.jugar)}">${esc(j.nombre)}</a>${extra}</li>`;
  function lista(guardados, votos) {
    const voto = v => `<span class="cu-voto${v.voto > 0 ? ' si' : ''}">${esc(t(v.voto > 0 ? 'Lo recomiendas' : 'No lo recomiendas'))}</span>`;
    return sub('GUARDADOS') + (guardados.length ? `<ul class="cu-lista">${guardados.map(j => enlace(j)).join('')}</ul>`
      : `<p class="cu-vacio">${esc(t('Aún no has guardado ningún juego: toca el marcapáginas de su tarjeta.'))}</p>`)
      + sub('TUS VOTOS DE HOY') + (votos.length ? `<ul class="cu-lista">${votos.map(v => enlace(v, voto(v))).join('')}</ul>`
      : `<p class="cu-vacio">${esc(t('Hoy aún no has votado. Vota en la ficha de cada juego: un voto al día.'))}</p>`);
  }
  // el caos primordial ilimitado: es de la cuenta y vale en todos los juegos (la función pide un juego, pero el pase no depende de él)
  function pase(caja) {
    const p = document.createElement('p'); p.className = 'cuenta-pase'; caja.append(p);
    CUENTA.rpc('pvp_energia', { p_juego: 'rumble' }).then(e => {
      if (!e || !p.isConnected) return;
      const vivo = e.pase_hasta && new Date(e.pase_hasta) > new Date();
      if (!vivo && !e.activa) return;
      const f = vivo ? new Date(e.pase_hasta).toLocaleDateString(IDIOMA.actual === 'en' ? 'en-GB' : 'es-ES') : '';
      p.innerHTML = '<b>' + esc(t('CAOS PRIMORDIAL ILIMITADO')) + '</b>: ' + esc(vivo ? t('activo hasta el {f}. Vale en todos los juegos.', { f }) : t('sin activar. Se usa la energía de cada juego.'));
    }).catch(() => { /* sin red o sin la función: no se enseña nada */ });
  }
  async function marcados(caja, ctx) {
    const mios = CUENTA_PERFIL.misJuegos({ guardados: MIS_VOTOS.guardados(), votos: MIS_VOTOS.votosDeHoy() }, await ctx.juegos());
    caja.innerHTML = '';   // si se ha pedido dos veces seguidas, vale la última
    caja.insertAdjacentHTML('beforeend', lista(mios.guardados, mios.votos));
  }
  return Object.freeze({ marcados, pase });
})();
