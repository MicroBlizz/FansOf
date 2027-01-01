// Fans of Squish · adaptador · FICHAS DEL ÁLBUM (tarea 1086): lo que se escribe al abrir un animal (su manía, sus formas y sus fotos) o un
// truco (sus tres pasos, que se mueven solos). Devuelve HTML; quien lo pone es album-ui.js.
'use strict';
SQ.creaAlbumFicha = retrato => {
  const dibujo = (k, cara, clase = '') => `<img class="sq-al-img ${clase}" src="${retrato(k, cara)}" alt="">`;
  const volver = '<button type="button" class="sq-al-volver" data-volver aria-label="' + tr('Volver') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>';
  // una ficha pequeña: si no se ha visto, en sombra y sin nombre
  function cromo(id, k, nombre, { visto, nuevo, cara = '', extra = '', toca = true } = {}) {
    const dentro = `${dibujo(k, cara)}${visto ? extra : ''}<b>${visto ? tr(nombre) : '???'}</b>${visto && nuevo ? `<i>${tr('NUEVO')}</i>` : ''}`;
    return `<button type="button" class="sq-al-cromo${visto ? '' : ' sq-al-no'}"${visto && toca ? ` data-ficha="${id}"` : ''}>${dentro}</button>`;
  }
  const mania = (k, cara, texto, clase, con) => `<div class="sq-al-mania ${clase}"><div>${dibujo(k, cara)}${con ? dibujo(con, '', 'sq-al-con') : ''}</div><b>${tr(texto)}</b></div>`;
  function animal(id, { album, estrellas }) {
    const a = SQ.ALBUM_ANIMALES[id];
    const formas = a.formas.map(k => cromo(k, k, SQ.ALBUM_FORMAS[k], { visto: !!album.visto[k], toca: false })).join('');
    const fotos = SQ.albumFotos(estrellas, SQ.PUZLES, id).map(f => `<div>${f.piezas.map(k => dibujo(k, 'mimo')).join('')}<small>${tr('Puzle {n}', { n: f.n + 1 })}</small></div>`).join('');
    return `${volver}<h2>${tr(a.nombre)}</h2>${dibujo(a.pieza, 'mimo', 'sq-al-grande')}
      <div class="sq-al-manias">${mania(a.pieza, 'mimo', a.bien, 'sq-al-si', a.con)}${a.mal ? mania(a.pieza, 'enfado', a.mal, 'sq-al-mal') : ''}</div>
      ${formas ? `<h3>${tr('Sus formas y variantes')}</h3><div class="sq-al-g sq-al-g4">${formas}</div>` : ''}
      <h3>${tr('Tus fotos de 3 estrellas')}</h3>${fotos ? `<div class="sq-al-fotos">${fotos}</div>` : `<p>${tr('Aún no hay ninguna')}</p>`}`;
  }
  function truco(id) {
    const t = SQ.ALBUM_TRUCOS[id];
    const pasos = t.pasos.map(([k, cara, con, como, texto], i) => `<div class="sq-al-paso"><em>${i + 1}</em><div class="sq-al-esc sq-al-${como || 'quieto'}">${con ? dibujo(con, '', 'sq-al-con') : ''}${dibujo(k, cara, 'sq-al-actor')}<s></s></div><b>${tr(texto)}</b></div>`).join('');
    return `${volver}<h2>${tr(t.nombre)}</h2>${pasos}<button type="button" class="sq-al-boton" data-jugar="${id}">${tr('Jugar un puzle con esto')}</button>`;
  }
  return { cromo, animal, truco };
};
