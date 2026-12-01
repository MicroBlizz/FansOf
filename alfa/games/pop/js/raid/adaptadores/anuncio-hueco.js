// Fans of Pop · RAID, el ANUNCIO para usar una superbomba más (adaptador de pantalla, tarea 495, opción A de Pepins, 01-12-2026): quien llega al
// tope de la semana de un objeto que lo admite (PP_CFG.raid.objetos.anuncios: la superbomba, 2 por raid) y aún tiene alguno en la mochila ve una
// ventana «Ya has usado las N» con VER ANUNCIO: +1 HUECO. Visto entero, el servidor apunta el anuncio (servidor/222) y el tope sube 1: la
// superbomba sale de su mochila, no se regala. Sin anuncios en este móvil (ppHayAnuncios: hoy solo alfa y desarrollo) o sin anuncios que
// queden, el aviso de siempre (lo decide quien llama con ofrece).
// · ofrece(r, k, tiene): ¿toca la ventana para el objeto k en la raid abierta r, con `tiene` de k en la mochila?
// · abre(r, k, avisa): la abre; `avisa(texto, color)` saca un letrero en la raid (el de PP_RAID_USA).
// Lee de Pop: ppAbre, ppCierra, ppBoton, ppIcono, ppHayAnuncios, ppVerAnuncio, ppBoing, play, tr, PP_CFG. Depende de PP_RAID_OBJETOS.
'use strict';
const PP_RAID_ANUNCIO = (() => {
  const cifras = () => PP_CFG.raid.objetos;
  const vistos = r => { const s = r.sinc.estado(); return (s && s.yo.anuncios) || {}; };
  const quedan = (r, k) => PP_RAID_OBJETOS.anunciosQuedan(cifras(), vistos(r), k);
  const MOTIVOS = Object.freeze({ sin_anuncios: 'Ya no quedan anuncios esta semana.', raid_acabada: 'La raid ya ha terminado.' });

  // solo la superbomba: la RPC y los textos son suyos (si otro objeto tuviera anuncios, haría falta su propia RPC)
  const ofrece = (r, k, tiene) => k === 'superbomba' && tiene > 0 && !!r.sinc.estado() && ppHayAnuncios() && quedan(r, k) > 0;

  // el anuncio se ha visto entero: el servidor apunta el hueco y la barra se repinta con el tope nuevo
  async function visto(r, avisa) {
    const res = await r.sinc.anuncio();
    r.hudT = 0;
    if (res.ok) { play('ppPremio'); avisa(tr('+1 hueco de superbomba'), '#b8ffb0'); return; }
    ppBoing(0.7);
    avisa(tr(MOTIVOS[res.motivo] || 'No se ha podido apuntar. Prueba otra vez en un rato.'));
  }
  function abre(r, k, avisa) {
    const tope = PP_RAID_OBJETOS.topes(cifras(), vistos(r))[k], n = quedan(r, k), A = PP_CFG.ayudas[k];
    const t = ppAbre(`<h2>${tr('Ya has usado las {n}', { n: tope })}</h2>${ppIcono(A.icono || 'i-' + k, 90, '#ffd1ec')}`
      + `<p class="pp-sub">${tr('Mira un anuncio y podrás usar 1 superbomba más esta semana.')}</p>`);
    t.classList.add('pp-raid-anuncio');
    const ver = ppBoton(tr('VER ANUNCIO: +1 HUECO'), 'pp-btn2 pp-verde', () => { ppCierra(); ppVerAnuncio('pop-raid-' + k, () => visto(r, avisa)); });
    const resto = document.createElement('p'); resto.className = 'pp-sub';
    resto.innerHTML = `<small>${n === 1 ? tr('Queda 1 anuncio esta semana') : tr('Quedan {n} anuncios esta semana', { n })}</small>`;
    t.append(ver, resto, ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
  }

  return Object.freeze({ ofrece, abre });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO;
