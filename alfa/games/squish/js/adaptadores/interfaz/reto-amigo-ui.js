// Fans of Squish · adaptador · RETAR A UN AMIGO (tarea 1068): mandar el enlace al ganar y, a quien lo abre, preguntarle si acepta.
'use strict';
SQ.creaRetoAmigoUi = pantalla => {
  const { $, E } = SQ;
  let pendiente = null;
  const cierra = () => { pendiente = null; $('desafio').hidden = true; };
  // por qué no se puede jugar lo que llega; null si se puede
  function pega({ n, dia }) {
    if (n === -2) return dia === SQ.dia(SQ.puertos.hora()) ? null : tr('Ese puzle de hoy ya pasó. ¡Prueba el de hoy!');
    return SQ.existe(SQ.habitacionDe(n)) ? null : tr('Ese nivel aún no está abierto');
  }
  return {
    cierra,
    manda(mia) {
      const texto = tr('Lo he hecho en {s} segundos en Fans of Squish. ¿Me ganas?', { s: mia.s });
      SQ.comparte(texto, SQ.enlaceReto(SQ.direccion(), { ...mia, de: E.guarda.nombre }));
    },
    // al abrir el juego: si la dirección trae un reto, se pregunta y se quita de la barra para que no salga otra vez al recargar
    recibe() {
      const q = SQ.leeReto(location.search, SQ.PUZLES.length);
      if (!q) return;
      history.replaceState(null, '', SQ.direccion() + location.hash);
      const no = pega(q);
      if (no) { pantalla.aviso(no, 3500); return; }
      pendiente = q;
      const puzle = q.n === -2 ? tr('Puzle de hoy') : tr(SQ.habitacionDe(q.n) ? 'Huerto {n}' : 'Cocina {n}', { n: q.n + 1 });
      $('desafio-quien').textContent = tr('{de} te reta: {puzle}', { de: q.de || tr('Un amigo'), puzle });
      $('desafio-marca').textContent = tr('Lo hizo en {s} segundos con {e} estrellas. ¿Le ganas?', { s: q.s, e: q.e });
      $('desafio').hidden = false;
    },
    acepta() {
      const q = pendiente;
      cierra();
      if (q) SQ.abreDuelo(q);
    },
  };
};
