// Fans of Squish · adaptador · BOTONES: qué hace cada uno.
'use strict';
SQ.ponBotones = ({ voz, musica, pantalla, rankingUi, amigos, suena }) => {
  const { $, E } = SQ, pulsa = (id, haz) => $(id).addEventListener('click', () => { suena(); voz.pop(); haz(); });
  const precio = () => pantalla.precio(E);
  function pista(como) {
    const puede = SQ.ofrecePista(), puesta = SQ.compraPista(como);
    if (puesta && como === 'anuncio') pantalla.aviso(tr('Aquí saldría un anuncio'));
    if (puede && !puesta) pantalla.aviso(tr('Así ya no se puede. ¡Dale a Repetir!'));   // gastó el tirón en otra zanahoria
    pantalla.cierraPista(); precio();
  }
  const QUE = {
    // el inicio
    jugar: () => (E.guarda.estrellas.every(q => q) ? pantalla.lista(E.guarda, 1) : SQ.abre(SQ.tocaAhora(E.guarda.estrellas, SQ.abierta))),
    cocina: () => pantalla.lista(E.guarda), cierra: () => { $('lista').hidden = true; },
    huerto: () => (SQ.abierta(1) ? pantalla.lista(E.guarda, 1) : pantalla.puerta(1, E.guarda.estrellas)),
    'cierra-puerta': () => { $('puerta').hidden = true; }, 'por-estrellas': () => SQ.abre(SQ.tocaEn(0, E.guarda.estrellas)),
    // la tienda y el pase, de momento solo en la alfa
    tienda: () => (SQ.puertos.dinero ? SQ.puertos.tiendaUi.abre() : pantalla.aviso(tr('La tienda de JunkCoon llega más adelante'))),
    pase: () => (SQ.puertos.dinero ? SQ.puertos.tiendaUi.pase() : pantalla.aviso(tr('El pase llega más adelante'))),
    podio: () => rankingUi.abre('hoy'), podio2: () => rankingUi.abre(E.reto && E.reto.huerto ? 'huerto' : 'cocina'), 'cierra-ranking': rankingUi.cierra,
    album: () => SQ.puertos.albumUi.abre(), 'cierra-libro': () => SQ.puertos.albumUi.cierra(),   // solo en la alfa (tarea 1086)
    // un Reto por habitación: con el huerto abierto se elige
    retar: () => (SQ.abierta(1) ? pantalla.retos(E.guarda) : SQ.abreReto()), denuevo: () => SQ.abreReto(E.reto.huerto), salir: SQ.alInicio,
    'reto-cocina': () => SQ.abreReto(), 'reto-huerto': () => SQ.abreReto(true), 'cierra-retos': () => { $('retos').hidden = true; },
    // retar a un amigo
    'reta-amigo': () => amigos.manda(E.fin.mia), acepta: amigos.acepta, 'cierra-desafio': amigos.cierra,
    // jugando
    volver() { if (!E.lio) SQ.alInicio(); },
    rep: SQ.repite,
    pis() {
      const q = SQ.ofrecePista();
      if (!q) { if (E.reto && E.pistas >= AJUSTES.reglas.pistas.length) pantalla.aviso(tr('¡Ya no quedan pistas aquí!')); return; }
      if (q.paga && q.anuncio) pantalla.eligePista(q); else if (q.paga) pista('monedas'); else if (q.anuncio) pista('anuncio');
      else pantalla.aviso(tr('En el reto, sin monedas no hay pista'));
    },
    'con-monedas': () => pista('monedas'), 'con-anuncio': () => pista('anuncio'), 'cierra-elige': pantalla.cierraPista,
    // al ganar
    sigue: SQ.sigue, sigue2: () => SQ.siguiente(E.n), otra: () => (E.n === -2 ? SQ.abreHoy() : SQ.abre(E.n)), 'a-casa': () => SQ.trasDescansar(() => SQ.trasVender(SQ.alInicio)),
    'a-lista'() { const cual = SQ.habitacionDe(E.n); SQ.trasDescansar(() => SQ.trasVender(() => { SQ.alInicio(); pantalla.lista(E.guarda, cual); })); },
    // el puzle de hoy y la trastada
    hoy: SQ.abreHoy,
    trastada() { if (!SQ.abreTrastada()) pantalla.aviso(tr('Hoy ya está recogido. ¡Mañana habrá otra!')); },
    doble() {
      if (!SQ.dobla()) return;
      pantalla.doblado(E.fin.pago * 2, E.guarda.monedas); voz.campana(3); pantalla.aviso(tr('Aquí saldría un anuncio'));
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
