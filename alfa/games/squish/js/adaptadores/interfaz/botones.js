// Fans of Squish · adaptador · BOTONES: qué hace cada uno.
'use strict';
SQ.ponBotones = ({ voz, musica, pantalla, rankingUi, suena }) => {
  const { $, E } = SQ, pulsa = (id, haz) => $(id).addEventListener('click', () => { suena(); voz.pop(); haz(); });
  const precio = () => pantalla.precio(E);
  const QUE = {
    // el inicio
    jugar: () => (E.guarda.estrellas.every(q => q) ? pantalla.lista(E.guarda) : SQ.abre(SQ.siguiente(E.guarda.estrellas))),
    cocina: () => pantalla.lista(E.guarda), cierra: () => { $('lista').hidden = true; },
    tienda: () => pantalla.aviso(tr('La tienda de JunkCoon llega más adelante')), pase: () => pantalla.aviso(tr('El pase llega más adelante')),
    podio: rankingUi.abre, podio2: rankingUi.abre, 'cierra-ranking': rankingUi.cierra,
    retar: SQ.abreReto, denuevo: SQ.abreReto, salir: SQ.alInicio,
    // jugando
    volver() { if (!E.lio) SQ.alInicio(); },
    rep: SQ.repite,
    pis() {
      const pista = SQ.compraPista();
      if (pista === 'anuncio') pantalla.aviso(tr('Sin monedas: aquí saldría un anuncio'));
      if (pista === 'sin_monedas') pantalla.aviso(tr('En el reto, sin monedas no hay pista'));
      precio();
    },
    // al ganar
    sigue: SQ.sigue, sigue2: () => SQ.alTunel(E.n + 1), otra: () => SQ.abre(E.n),
    doble() {
      if (!SQ.dobla()) return;
      pantalla.doblado(E.fin.pago * 2); voz.campana(3); pantalla.aviso(tr('Aquí saldría un anuncio'));
    },
  };
  for (const [id, haz] of Object.entries(QUE)) pulsa(id, haz);
  $('puz').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { suena(); voz.pop(); SQ.abre(+b.dataset.i); } });
  for (const b of document.querySelectorAll('.sq-musica')) b.addEventListener('click', () => {
    suena();
    E.guarda.musica = !E.guarda.musica;
    musica.suena(E.guarda.musica); pantalla.musica(E.guarda.musica);
    SQ.salva();
  });
  musica.suena(E.guarda.musica); pantalla.musica(E.guarda.musica); precio();
};
