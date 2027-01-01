// Fans of Squish · adaptador · ÁLBUM (tarea 1086): la ventana con sus dos pestañas, las páginas, cobrar una y entrar en una ficha. Solo en la
// alfa (SQ.puertos.album).
'use strict';
SQ.creaAlbumUi = ({ retratos, pantalla, voz }) => {
  const { $, E } = SQ, ficha = SQ.creaAlbumFicha(retratos), cuerpo = $('libro-cuerpo');
  let tab = 'animales', abierta = '';

  function cromo(pagina, id) {
    const { visto, nuevo } = E.guarda.album, extra = { visto: !!visto[id], nuevo: !!nuevo[id] };
    if (pagina.tab === 'animales') return ficha.cromo(id, SQ.ALBUM_ANIMALES[id].pieza, SQ.ALBUM_ANIMALES[id].nombre, extra);
    const t = SQ.ALBUM_TRUCOS[id];
    return ficha.cromo(id, t.icono, t.nombre, { ...extra, cara: t.cara || '', extra: '<u></u>' + (t.giro ? '<q>&#8635;</q>' : '') });
  }
  function pagina(p) {
    const q = SQ.albumPagina(E.guarda.album, p);
    const premio = q.lista ? `<button type="button" class="sq-al-boton" data-cobra="${p.id}">${tr('Coger {n}', { n: p.premio })}</button>`
      : `<span class="sq-al-premio">${q.cobrada ? tr('Cogido') : `${p.premio}<i class="sq-mon"></i>`}</span>`;
    return `<section class="sq-al-pag"><header><h3>${tr(p.titulo)}</h3><span class="sq-al-barra"><s style="width:${100 * q.tengo / q.de}%"></s><em>${q.tengo}/${q.de}</em></span>${premio}</header>
      <div class="sq-al-g ${p.fichas.length > 6 ? 'sq-al-g4' : 'sq-al-g3'}">${p.fichas.map(id => cromo(p, id)).join('')}</div></section>`;
  }
  function pinta() {
    for (const b of $('libro-pestanas').children) b.classList.toggle('sq-si', b.dataset.tab === tab);
    cuerpo.innerHTML = !abierta ? SQ.ALBUM_PAGINAS.filter(p => p.tab === tab).map(pagina).join('')
      : tab === 'animales' ? ficha.animal(abierta, E.guarda) : ficha.truco(abierta);
    cuerpo.scrollTop = 0;
  }
  function cierra() {
    $('libro').hidden = $('libro-premio').hidden = true;
    $('album').classList.toggle('sq-premio', SQ.albumHayPremio(E.guarda.album));
    E.guarda.album.nuevo = {}; SQ.salva();   // lo visto en el álbum deja de ser nuevo
  }
  function abre() {
    // los dibujos del huerto llegan con el juego ya abierto
    if (!SQ.puertos.huerto.listo) { SQ.puertos.huerto.pide(abre); return; }
    abierta = ''; tab = 'animales';
    $('libro').hidden = false;
    pinta();
  }
  function cobra(id) {
    const p = SQ.ALBUM_PAGINAS.find(q => q.id === id), dado = SQ.albumCobra(E.guarda, id);
    if (!dado) return;
    SQ.salva();
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    $('libro-premio').innerHTML = `<div class="sq-al-fiesta"><b>${tr('¡Página completa!')}</b><span>${tr(p.titulo)}</span><img src="img/iconos/cofre.webp" alt=""><strong><i class="sq-mon"></i>+${dado}</strong><button type="button" class="sq-al-boton">${tr('¡Guay!')}</button></div>`;
    $('libro-premio').hidden = false;
    voz.campana(3);
    pinta();
  }
  function juega(truco) {
    const n = SQ.albumPuzleDe(SQ.PUZLES, truco, i => SQ.seAbre(i));
    if (n < 0) { pantalla.aviso(tr('Primero abre el huerto')); return; }
    cierra(); SQ.abre(n);
  }
  const HAZ = { tab: v => { tab = v; abierta = ''; pinta(); }, ficha: v => { abierta = v; pinta(); }, volver: () => { abierta = ''; pinta(); }, cobra, jugar: juega };
  $('libro').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.id === 'sq-cierra-libro') return;   // ese lo lleva botones.js
    voz.pop();
    if (b.closest('#sq-libro-premio')) { $('libro-premio').hidden = true; return; }
    const que = Object.keys(HAZ).find(k => k in b.dataset);
    if (que) HAZ[que](b.dataset[que]);
  });
  return { abre, cierra };
};
