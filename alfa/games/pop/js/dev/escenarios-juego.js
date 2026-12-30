// Fans of Pop · ESCENARIOS, el adaptador (tareas 404 y 400, ADR 247): entrar en un escenario de js/dev/escenarios-reglas.js, dar un toque del
// bot (js/dev/escenarios-bot.js) y decir si ya acabó, leyendo la pantalla. Lo usan la prueba de rendimiento, el smoke y el comparador.
// No crea temporizadores: el ritmo lo pone quien lo mueve (`juega` recibe la `espera` de quien lo llama). Un fallo sube a quien llama.
'use strict';
const PP_ESCENARIOS = (() => {
  const R = PP_ESCENARIOS_R, B = PP_ESCENARIOS_BOT;
  const NIVEL_DE_LADO = Object.freeze({ 4: 5, 5: 10, 6: 30 });   // el nivel global que se juega para cada lado de tablero (ninguno es de duelo: el nivel 5 es el primero de 4 por 4 normal)
  let coleAntes = null, estrenosAntes, dentro = false;   // `dentro`: hay un escenario en curso (entra → sal)
  const tablero = () => PP_P && PP_P.T;
  const nivelDe = e => NIVEL_DE_LADO[e.lado];

  // el equipo de un escenario (PP_ESCENARIOS_R.EQUIPOS): todos al máximo y ese equipo en Niveles; `sal` devuelve la colección de antes
  function ponEquipo(nombre) {
    if (!nombre) return;
    coleAntes = ppCole(); estrenosAntes = SAVE.estrenos;
    SAVE.estrenos = { ...estrenosAntes, equipo: 2 };   // el escenario juega con equipo aunque la partida no lo tenga abierto
    const e = PP_COLE.todosAlMaximo(coleAntes);
    e.eq.N = [...R.EQUIPOS[nombre]];
    ppColeGuarda(e);
  }
  function quitaEquipo() { if (coleAntes) { SAVE.estrenos = estrenosAntes; ppColeGuarda(coleAntes); coleAntes = null; } }

  function entraNivel(e) {
    const g = nivelDe(e);
    if (!PP_P) ppNuevaRuta();
    PP_P.nivel = g; ppEntra(g);
    if (PP_PANT.actual !== 'sala' || !tablero()) throw new Error('sin-nivel');
  }
  // entra en el escenario `id` y lo deja listo para tocar; lanza Error con el motivo si no puede
  function entra(id) {
    const e = R.de(id);
    if (!e) throw new Error('sin-escenario-' + id);
    dentro = true; PP_AUTOMATICO.pon(true);   // mientras juega, el juego no saca compañeros escondidos (js/comun/partida/entorno.js)
    empieza(e);
    // si nada más entrar ya se ve el final (un panel o una ventana del escenario anterior), jugarlo daría un verde falso
    if (acabado(id, R.MODOS.final)) throw new Error('sigue-el-final-anterior');
  }
  function empieza(e) {
    if (e.tipo === 'duelo') { PP_P = null; ppNuevoDuelo(); return; }
    if (e.tipo === 'memoria') { PP_P = null; ppNuevaMemoria(R.MEMORIA.mundo, R.MEMORIA.dif, { limpio: true }); return; }
    ponEquipo(e.equipo);
    entraNivel(e);
  }

  const estado = (T, extra) => Object.assign({ n: T.n, mask: T.mask, up: T.up, sol: [...T.sol], turnos: false, fila: null, pierde: false }, extra);
  // un toque del bot en un nivel; `resuelve`: juega hasta ganar; si no, con el último toque a mano vuelve a entrar para no ganarlo.
  // Devuelve true si dio un toque de verdad (volver a entrar no cuenta)
  function tocaNivel(e, resuelve, extra) {
    const T = tablero();
    if (!T || T.hecho || PP_PANT.actual !== 'sala') { if (!resuelve) { ppCierra(); ppEntra(nivelDe(e)); } return false; }
    if (!resuelve && !B.sinUltimo([...T.sol])) { ppCierra(); ppEntra(nivelDe(e)); return false; }
    if (extra && extra.pierde && T.parado) return false;
    const i = B.eligeToque(estado(T, extra));
    if (i < 0) return false;
    ppToque(i);
    return true;
  }
  // el duelo es por turnos: un toque en su fila y, al siguiente latido, ¡LISTO!
  function tocaDuelo(modo) {
    const D = PP_DUELO;
    if (!D || D.fin) { if (modo === R.MODOS.sigue) { PP_P = null; ppNuevoDuelo(); } return false; }
    if (D.turno !== 'yo') return false;
    if (D.esta.length) { ppDueloListo(); return true; }
    const i = B.eligeToque({ n: D.T.n, mask: D.T.mask, up: D.T.up, sol: [], turnos: true, fila: D.fila, pierde: false });
    if (i < 0) return false;
    ppDueloToque(i);
    return true;
  }
  function tocaMemoria(modo) {
    const M = PP_MEM;
    if (!M) return false;
    if (M.fase === 'fin' && modo === R.MODOS.sigue) { PP_P = null; ppNuevaMemoria(R.MEMORIA.mundo, R.MEMORIA.dif, { limpio: true }); return false; }
    const i = B.toqueMemoria({ fase: M.fase, sec: M.sec, paso: M.paso, mask: M.T.mask, fallaEn: R.fallaEn(modo) });
    if (i < 0) return false;
    ppMemToque(i);
    return true;
  }
  // un toque del bot (o pulsar la cortinilla si está activa); true si tocó de verdad una burbuja (o el ¡LISTO! del duelo)
  function toca(id, modo) {
    const e = R.de(id);
    if (!e) throw new Error('sin-escenario-' + id);
    if (ppCortActiva()) { ppCortPulsa(); return false; }
    if (e.tipo === 'nivel') return tocaNivel(e, modo === R.MODOS.final);
    if (e.tipo === 'victoria' || e.tipo === 'entrada') return tocaNivel(e, true);
    if (e.tipo === 'derrota') return tocaNivel(e, true, { pierde: true });
    if (e.tipo === 'duelo') return tocaDuelo(modo);
    return tocaMemoria(modo);
  }
  // lo que se ve, plano, para PP_ESCENARIOS_R.acabado
  const vista = () => ({
    panelVictoria: !!document.querySelector('.pp-vic-panel'),
    modalAbierto: !$pp('#pp-modal').hidden,
    dueloFin: (PP_DUELO && PP_DUELO.fin) || null,
    memoriaFase: (PP_MEM && PP_MEM.fase) || null,
  });
  const acabado = (id, modo) => R.acabado(R.de(id).tipo, modo, vista());
  const ritmo = id => R.ritmo(R.de(id).tipo);
  // toca a su ritmo hasta que acaba o se pasan `tope` ms; `espera(ms)` (promesa) la pone quien llama. Da los ms y los `toques` de verdad
  async function juega(id, modo, { espera, tope }) {
    let ms = 0, toques = 0;
    while (!acabado(id, modo) && ms < tope) {
      if (toca(id, modo)) toques++;
      const t = ritmo(id);
      await espera(t); ms += t;
    }
    return { acabado: acabado(id, modo), ms, toques };
  }
  // todo como si nada: el equipo de antes, sin ventana ni panel de fin (se vacía la tarjeta: cerrada, el panel seguía en el DOM) y en la portada
  function sal() { dentro = false; PP_AUTOMATICO.pon(false); quitaEquipo(); ppCierra(); $pp('#pp-tarjeta').innerHTML = ''; ppIrA('titulo'); }
  return Object.freeze({ NIVEL_DE_LADO, entra, toca, vista, acabado, ritmo, juega, sal, enCurso: () => dentro });
})();
