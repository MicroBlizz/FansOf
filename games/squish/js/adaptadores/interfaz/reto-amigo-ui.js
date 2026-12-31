// Fans of Squish · adaptador · AMIGOS (tarea 1068): mandar un reto al ganar o una invitación a la liga y, a quien abre el enlace, preguntarle si acepta.
// `lista` es la de core (AMIGOS.crea).
'use strict';
SQ.creaRetoAmigoUi = ({ pantalla, rankingUi, lista, ranking }) => {
  const { $, E } = SQ;
  let pendiente = null;
  const cierra = () => { pendiente = null; $('desafio').hidden = true; };
  // por qué no se puede jugar lo que llega; null si se puede
  function pega({ n, dia }) {
    if (n === -2) return dia === SQ.dia(SQ.puertos.hora()) ? null : tr('Ese puzle de hoy ya pasó. ¡Prueba el de hoy!');
    return SQ.existe(SQ.habitacionDe(n)) ? null : tr('Ese nivel aún no está abierto');
  }
  function pregunta(quien, marca, boton, haz) {
    pendiente = haz;
    $('desafio-quien').textContent = quien; $('desafio-marca').textContent = marca; $('acepta').textContent = boton;
    $('desafio').hidden = false;
  }
  async function apunta(codigo) {
    try { await ranking.lista('cocina'); } catch (e) { console.warn('Squish: sin cuenta todavía', e); }   // la primera vez crea la de invitado
    const r = await lista.anadir(codigo);
    if (!r.ok && r.motivo !== 'ya') { pantalla.aviso(AMIGOS.motivoTexto(r.motivo), 3500); return; }
    rankingUi.abre('liga');
  }
  function invitado(codigo) {
    const de = new URLSearchParams(location.search).get('de');
    AMIGOS.quitaCodigoUrl();
    history.replaceState(null, '', SQ.direccion() + location.hash);
    pregunta(tr('{de} te invita a su liga', { de: (de || '').slice(0, 16) || tr('Un amigo') }), tr('Cada puzle de hoy suma estrellas. El lunes, corona para quien gane.'), tr('¡Me apunto!'), () => apunta(codigo));
  }
  return {
    cierra,
    async invita() {
      const r = await lista.miCodigo();
      if (!r.ok) { pantalla.aviso(AMIGOS.motivoTexto(r.motivo), 3500); return; }
      const enlace = AMIGOS.enlace(SQ.direccion(), r.codigo) + (E.guarda.nombre ? '&de=' + encodeURIComponent(E.guarda.nombre) : '');
      SQ.comparte(tr('Únete a mi liga de Fans of Squish y a ver quién gana la corona.'), enlace);
    },
    manda(mia) {
      const texto = tr('Lo he hecho en {s} segundos en Fans of Squish. ¿Me ganas?', { s: mia.s });
      SQ.comparte(texto, SQ.enlaceReto(SQ.direccion(), { ...mia, de: E.guarda.nombre }));
    },
    // al abrir el juego: si la dirección trae un reto, se pregunta y se quita de la barra para que no salga otra vez al recargar
    recibe() {
      const codigo = AMIGOS.codigoDe(location.search);
      if (codigo) { invitado(codigo); return; }
      const q = SQ.leeReto(location.search, SQ.PUZLES.length);
      if (!q) return;
      history.replaceState(null, '', SQ.direccion() + location.hash);
      const no = pega(q);
      if (no) { pantalla.aviso(no, 3500); return; }
      const puzle = q.n === -2 ? tr('Puzle de hoy') : tr(SQ.habitacionDe(q.n) ? 'Huerto {n}' : 'Cocina {n}', { n: q.n + 1 });
      pregunta(tr('{de} te reta: {puzle}', { de: q.de || tr('Un amigo'), puzle }), tr('Lo hizo en {s} segundos con {e} estrellas. ¿Le ganas?', { s: q.s, e: q.e }), tr('¡A por ello!'), () => SQ.abreDuelo(q));
    },
    acepta() {
      const haz = pendiente;
      cierra();
      if (haz) haz();
    },
  };
};
