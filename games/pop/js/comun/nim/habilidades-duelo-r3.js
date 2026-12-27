// Fans of Pop · HABILIDADES DE DUELOS DE LA REGIÓN 3 (aplicación; tarea 723): los cinco escondidos de día del Mundo Píxel en los niveles con duelo contra la
// máquina (no en el del CEO ni contra gente). Todas con botón en la barra de ayudas (con la miniatura del compañero; se va al gastarlo), una vez por duelo
// (dos a las 5 estrellas): Teletransporte (dTele: tocas una burbuja y luego un hueco de otra fila), Lag (dLag: armado, al pulsar ¡LISTO! el rival tiene que
// reventar 2 o más), Encoger (dEncoger: las filas de 3 o más pierden 1 al momento), Doble fila (dDoble: armada, ese turno vales en dos filas) y Pausa
// (dPausa: ese turno la barra de estrellas no baja; solo en duelos con barra). Las que cambian las filas solo en duelos por filas, como las de la región 2.
// Su lógica pura, en js/comun/nim/duelo-mesa-r3.js; los ganchos, en js/comun/nim/nimnivel.js, js/comun/nim/duelo-cruz.js y js/comun/tienda/potenciadores.js.
'use strict';
const PP_HAB_D3 = (() => {
  // su estado en el duelo: usadas de cada una, la que se está eligiendo, la burbuja de salida del Teletransporte, lo armado y las filas tocadas este turno
  const estado = N => (N.habD3 = N.habD3 || { usadas: {}, modo: null, desde: null, lag: false, lagRival: false, doble: false, filas: [], pausa: false });
  const porFilas = N => !N.regla || N.regla === 'filas';
  // las que piden duelo por filas y la de la barra de estrellas
  const FILAS = Object.freeze({ dTele: true, dLag: true, dEncoger: true, dDoble: true });
  const leQueda = (N, k) => PP_HAB.queda(ppHabDUsos(k), estado(N).usadas[k]);
  const gasta = (N, k) => { const h = estado(N); h.usadas[k] = (h.usadas[k] || 0) + 1; h.modo = null; };
  // el tablero cambiado por Encoger o Teletransporte pasa a ser la foto del principio de tu turno (no se apila: DESHACER no lo devuelve y sigue llevándote al turno anterior)
  const retrata = T => { const f = T.nim.fotos; if (f && f.length) f.pop(); ppNimFoto(T); };
  const libre = T => !!T && !!T.nim && T.nim.turno === 'yo' && !T.nim.fin && !T.nim.previa && !T.hecho && !ppCortActiva();
  const grupo = T => T.nim.grupo || PP_DUELO_MESA.base(T.n, T.mask);
  function luce(id, frase, i) {
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, i === undefined ? undefined : 'tablero', i); ppFlota(frase, null, 'medio', '#ff8a2a'); play('ppSalto'); ppBarraAyudas();
  }
  // ¿sale su botón? Le queda una vez y vale en este duelo
  const vale = (N, k) => leQueda(N, k) && (!FILAS[k] || porFilas(N)) && (k !== 'dPausa' || !!N.barra);
  // ¿está encendido? (eligiendo o armado)
  const activa = (h, k) => h.modo === k || (k === 'dLag' && h.lag) || (k === 'dDoble' && h.doble);
  const BOTON = Object.freeze({ dTele: id => elige(id), dLag: id => arma(id, 'lag'), dEncoger: id => encoge(id), dDoble: id => arma(id, 'doble'), dPausa: id => pausa(id) });
  // los botones: uno por compañero de duelo de la región 3 que aún puede ayudar (los llama ppBarraAyudas, js/comun/tienda/potenciadores.js)
  function botones(barra, T) {
    const N = T.nim; if (N.dm) return;   // con manía, como los de la región 2, no actúan
    for (const k of Object.keys(BOTON)) {
      const id = ppHabDQuien(k); if (!id || !vale(N, k)) continue;
      const bt = document.createElement('button'), nombre = tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
      bt.type = 'button'; bt.className = 'pp-ayuda' + (activa(estado(N), k) ? ' pp-activa' : ''); bt.dataset.id = id;   // su hueco del equipo (ppBarraEquipoDuelo)
      bt.appendChild(ppMiniatura('sl-' + id, 52));
      bt.insertAdjacentHTML('beforeend', `<b>${tr('GRATIS')}</b><i>${nombre}</i>`);
      bt.setAttribute('aria-label', nombre);
      bt.onclick = () => { play('select'); pulsa(k); };
      barra.appendChild(bt);
    }
  }
  // al empezar tu turno, sin nada reventado aún
  function alEmpezarTurno(T) {
    if (T.nim.esta.length) { ppFlota(tr('Úsalo al empezar tu turno'), null, 'medio', '#ff6ec7'); return false; }
    return true;
  }
  // Teletransporte: el botón pone a elegir (otra pulsación, lo cancela)
  function elige() {
    const T = PP_P && PP_P.T; if (!libre(T) || !alEmpezarTurno(T)) return;
    const h = estado(T.nim); h.modo = h.modo === 'dTele' ? null : 'dTele'; h.desde = null; PP_AYUDA.modo = null; if (T.nim.habD) T.nim.habD.modo = null;   // y deja la elección de la región 2 que hubiera a medias
    if (h.modo) ppFlota(tr('Toca la burbuja que quieras pasar a otra fila'), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // Lag y Doble fila: pulsarlo lo arma (otra vez, lo desarma); se gastan al usarse
  function arma(id, clave) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const h = estado(T.nim);
    if (clave === 'doble' && !alEmpezarTurno(T)) return;
    h[clave] = !h[clave]; h.modo = null;
    const frases = { lag: [tr('Lag: el rival tendrá que hacer pop en 2 o más'), tr('Lag desactivado')], doble: [tr('Doble fila: este turno puedes usar dos filas'), tr('Doble fila desactivada')] };
    ppFlota(frases[clave][h[clave] ? 0 : 1], null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  function encoge(id) {
    const T = PP_P && PP_P.T; if (!libre(T) || !alEmpezarTurno(T)) return;
    const r = PP_DUELO_R3.encoge(T.mask, T.up, grupo(T));
    if (!r.ok) { ppFlota(tr('Ninguna fila tiene 3 o más'), null, 'medio', '#ff6ec7'); return; }
    T.up = r.up; for (const i of r.quitadas) PP_FX.celdas[i] = { t: 0, dir: 'pop', demora: 0 };
    gasta(T.nim, 'dEncoger'); luce(id, tr('¡Encogidas! Las filas largas pierden 1'));
    retrata(T);
  }
  function pausa(id) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    estado(T.nim).pausa = true; gasta(T.nim, 'dPausa'); luce(id, tr('¡Pausa! La barra no baja este turno'));
  }
  // el toque del Teletransporte: la burbuja de salida y luego el hueco. true si el toque era para eso (lo llama ppNimToque)
  function toque(T, i) {
    const N = T.nim, h = N.habD3; if (!h || h.modo !== 'dTele') return false;
    if (!libre(T) || i < 0 || !T.mask[i]) return true;
    if (h.desde === null) {
      if (!PP_DUELO_R3.salidaValida(T.mask, T.up, i)) { ppFlota(tr('Toca una burbuja que esté arriba'), null, 'medio', '#ff6ec7'); return true; }
      h.desde = i; ppFlota(tr('Ahora toca un hueco de otra fila'), null, 'medio', '#ff8a2a'); return true;
    }
    const r = PP_DUELO_R3.teletransporta(T.mask, T.up, grupo(T), h.desde, i);
    if (!r.ok) { ppFlota(r.error === 'misma_fila' ? tr('Tiene que ser otra fila') : tr('Toca un hueco donde ya hizo pop'), null, 'medio', '#ff6ec7'); return true; }
    PP_FX.celdas[h.desde] = { t: 0, dir: 'pop', demora: 0 }; PP_FX.celdas[i] = { t: 0, dir: 'sube', demora: 0.15 };
    T.up = r.up; h.desde = null; gasta(N, 'dTele');
    luce(ppHabDQuien('dTele'), tr('¡Teletransporte!'), i);
    retrata(T);
    return true;
  }
  // el Turbo da otra jugada: sus filas empiezan de cero (si la Doble fila ya se gastó, se acaba)
  function nuevaJugada(N) { const h = N.habD3; if (!h) return; if (h.filas.length > 1) h.doble = false; h.filas = []; }
  // la burbuja de salida elegida, para marcarla (o null)
  const salida = N => (N.habD3 && N.habD3.modo === 'dTele' ? N.habD3.desde : null);
  // Doble fila: ¿vale tocar en la fila `fila`? (null: no hay Doble fila armada y manda la regla de siempre). Lo llama ppNimToque
  function filaVale(N, fila) {
    const h = N.habD3; if (!h || !h.doble) return null;
    return PP_DUELO_R3.filaVale(h.filas, fila, true);
  }
  // apunta la fila del toque; la segunda fila gasta la Doble fila
  function anota(N, fila) {
    const h = N.habD3; if (!h || !h.doble || h.filas.includes(fila)) return;
    h.filas.push(fila);
    if (h.filas.length === 2) { gasta(N, 'dDoble'); luce(ppHabDQuien('dDoble'), tr('¡Doble fila!')); }
  }
  // al pulsar ¡LISTO! y pasar el turno al rival: el Lag armado pasa a su turno; la Pausa y la Doble fila se acaban
  function finTurno(N) {
    const h = N.habD3; if (!h) return;
    if (h.lag) { h.lag = false; h.lagRival = true; gasta(N, 'dLag'); luce(ppHabDQuien('dLag'), tr('¡Lag! El rival tiene que hacer pop en 2 o más')); }
    h.pausa = false; h.doble = false; h.filas = []; h.modo = null; h.desde = null;
  }
  // lo que manda en el turno del rival: cuántas tiene que reventar como mínimo (1 sin Lag)
  const minimoRival = N => (N.habD3 && (N.habD3.lagRival || N.habD3.lag) ? 2 : 1);
  // tras jugar el rival, el Lag se acaba
  const rivalJugo = N => { if (N.habD3) N.habD3.lagRival = false; };
  // ¿gana el rival que mueve ahora? Con Lag, solo sus jugadas de 2 o más (null: sin Lag, manda lo de siempre)
  function ganaRival(T, cerrado) {
    const N = T.nim; if (minimoRival(N) < 2) return null;
    return PP_DUELO_R3.ganaSin(ppFilasDuelo(T), cerrado, 2, ppNimGana);
  }
  // la barra de estrellas está parada este turno (lo mira ppDcReloj, js/comun/nim/duelo-cruz.js)
  const pausada = N => !!(N.habD3 && N.habD3.pausa);
  // al volver atrás con Deshacer: nada a medias (lo gastado no vuelve)
  function vuelveA(N) { const h = N.habD3; if (h) { h.modo = null; h.desde = null; h.lag = false; h.doble = false; h.filas = []; } }
  // pulsar el botón de una (también lo usan los tests)
  const pulsa = k => { const id = ppHabDQuien(k); if (id) BOTON[k](id); };
  return Object.freeze({ botones, pulsa, toque, salida, nuevaJugada, filaVale, anota, finTurno, minimoRival, rivalJugo, ganaRival, pausada, vuelveA, leQueda });
})();
