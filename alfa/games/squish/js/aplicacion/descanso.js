// Fans of Squish · aplicación · DESCANSO: aplica a la partida lo de dominio/descanso.js. Los premios se guardan al ganar; lo que hay que enseñar
// (cofre, mimos, siesta) espera en SQ.E.pendiente hasta que se sale de la fiesta. Solo si SQ.puertos.descanso (tarea 1066, de momento en la alfa).
'use strict';
(() => {
  function cofre(E, premio) {
    E.guarda.cofres[premio.tramo] = 1;
    regala(E, premio);
    E.pendiente.push({ que: 'cofre', ...premio }, { que: 'mimos' });
  }
  function regala(E, { monedas, pistas }) { E.guarda.monedas += monedas; E.guarda.pistasGratis += pistas; }
  // al ganar un puzle (no en el reto): monedas dobles de la siesta, cofre del tramo y cansancio
  SQ.descansoGana = (E, premio) => {
    const g = E.guarda, reglas = AJUSTES.reglas;
    E.pendiente = [];
    if (!SQ.puertos.descanso) return;
    if (g.dobles > 0 && premio.pago > 0) { premio.pago *= 2; g.dobles--; }
    const toca = SQ.cofreDeTramo(g, E.n, reglas.tramo);
    if (toca) cofre(E, toca);
    const { seguidos, ultimo, sueno } = SQ.cansancio(g, SQ.puertos.hora(), reglas.siesta);
    Object.assign(g, { seguidos, ultimo });
    if (sueno) E.pendiente.push({ que: 'siesta' });
  };
  // al poner cualquier puzle: quien juega sin haber dormido lo suyo se queda sin el regalo de la siesta
  SQ.seAcabaLaSiesta = () => {
    SQ.despierta();
    const g = SQ.E.guarda;
    if (g.dormidos) { g.dormidos = 0; SQ.salva(); }
  };
  // enseña lo pendiente, una cosa tras otra, y luego sigue con `despues`
  SQ.trasDescansar = despues => {
    const { E } = SQ, q = E.pendiente.shift();
    if (!q) { despues(); return; }
    if (q.que !== 'siesta') { SQ.puertos.descansoUi[q.que](q, () => SQ.trasDescansar(despues)); return; }
    const g = E.guarda;
    g.dormidos = SQ.puertos.hora(); g.seguidos = 0; SQ.salva();   // si se cierra aquí mismo, también cuenta
    SQ.puertos.descansoUi.siesta(q, duerme => {
      if (duerme) { E.pendiente = []; SQ.alInicio(); return; }
      g.dormidos = 0; SQ.salva(); SQ.trasDescansar(despues);
    });
  };
  // al volver al inicio: si han dormido lo suyo, el regalo
  SQ.despierta = () => {
    const { E } = SQ, g = E.guarda, reglas = AJUSTES.reglas.siesta;
    if (!SQ.puertos.descanso || !SQ.haDormido(g, SQ.puertos.hora(), reglas)) return;
    Object.assign(g, { dormidos: 0, seguidos: 0, dobles: reglas.dobles });
    SQ.salva();
    SQ.puertos.descansoUi.despierto(reglas);
  };
  // ---- el puzle de hoy (n = -2): el mismo para todo el mundo
  SQ.abreHoy = () => {
    const { E } = SQ;
    E.reto = null;
    E.diaHoy = SQ.dia(SQ.puertos.hora());   // el del puzle que se juega, aunque se acabe pasada la medianoche
    SQ.abrePuzle(SQ.ronda(AJUSTES.reglas.hoy.ronda, null, SQ.azarDe(E.diaHoy)), -2);
    E.crono = SQ.relojDeHoy(E.guarda, E.diaHoy);
  };
  // se guarda al salir o al esconder el juego con el puzle de hoy a medias
  SQ.guardaReloj = () => {
    const { E } = SQ;
    if (E.n !== -2 || E.escena !== 'juego') return;
    E.guarda.reloj = { dia: E.diaHoy, s: Math.round(E.crono) };
    SQ.salva();
  };
  // la primera vez que se acaba cuenta para el ranking y la liga (si no se pidió pista)
  function apuntaMarca(E) {
    const g = E.guarda, marca = SQ.marcaDeHoy(g, { dia: E.diaHoy, s: SQ.segundos(E.crono), e: E.hechas });
    g.hoyFuera = E.diaHoy;
    if (marca) g.marcaHoy = marca;
  }
  // la primera vez de cada día da monedas; cada siete días hechos, además un cofre
  SQ.ganaHoy = E => {
    const g = E.guarda, dia = SQ.dia(SQ.puertos.hora()), { monedas, semana } = AJUSTES.reglas.hoy, premio = { pago: 0, extraRacha: 0, corona: false, mejor: E.hechas };
    E.pendiente = [];
    apuntaMarca(E);
    if (g.hoy === dia) return premio;
    g.hoy = dia; g.dias++; premio.pago = monedas;
    if (g.dias % semana === 0) { const c = { ...AJUSTES.reglas.tramo, semana }; regala(E, c); E.pendiente.push({ que: 'cofre', ...c }); }
    return premio;
  };
  // ---- la trastada: una al día
  SQ.hayTrastada = () => SQ.E.guarda.trastada !== SQ.dia(SQ.puertos.hora());
  SQ.abreTrastada = () => {
    if (!SQ.hayTrastada()) return false;
    const reglas = AJUSTES.reglas.trastada;
    SQ.puertos.descansoUi.trastada(reglas, () => {
      const g = SQ.E.guarda;
      g.trastada = SQ.dia(SQ.puertos.hora()); g.monedas += reglas.monedas;
      SQ.salva(); SQ.alInicio();
    });
    return true;
  };
})();
