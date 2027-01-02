// Fans of Pop · SUBES DE NIVEL en la pantalla (adaptador; mundo 56, tarea 744): la ventana para elegir poder. La regla, en
// mundos/mecanicas/charco-horda.js; lo que mira la partida, en partida/mecanicas-partida.js (ppMecResuelve y ppMecToque).
// La ventana sale un momento después de la jugada, nunca sobre un nivel ganado o ya perdido. No tiene X (atrás no la cierra): se elige. Si algo
// la quitara de en medio, el siguiente toque en el tablero la vuelve a abrir. Sin toques, sale antes de dar el nivel por perdido.
'use strict';
const PP_HORDA = (() => {
  const ESPERA = 450;
  const PODER = Object.freeze({
    cruz: { nombre: 'Doble cruz', dibujo: 'f-horda-carta', clase: 'pp-btn', aviso: '¡Toca: llega el doble!' },
    toques: { nombre: '+2 toques', dibujo: 'f-horda-cafe', clase: 'pp-btn2 pp-cobrar', aviso: '¡Dos toques más!' },
    una: { nombre: 'Pop en una', dibujo: 'f-horda-conejo', clase: 'pp-btn2', aviso: '¡Toca la que quieras!' },
    fila: { nombre: 'Barre una fila', dibujo: 'f-horda-corbata', clase: 'pp-btn2 pp-pago', aviso: '¡Toca una fila!' },
  });
  let reloj = null;
  const vigente = T => !!PP_P && PP_P.T === T && !T.hecho && !T.parado && !T.repite;   // (`repite`: el vídeo de la jugada)
  const toca = T => !!(T.mec && T.mec.pendientes && !T.mec.poder);
  const abierta = () => !$pp('#pp-modal').hidden;

  function elige(T, clave) {
    if (!vigente(T) || !PP_MEC_CH.elige(T.mec, clave)) { ppCierra(); return; }
    ppCierra();
    if (clave === 'toques') T.limite += PP_MEC_CH.TOQUES_EXTRA;
    T.jugada = null;   // el vídeo de la mejor jugada no sabe repetir un poder
    T.pista = null; ppManitaSigue(T);
    ppFlota(tr(PODER[clave].aviso), null, 'medio', '#e0458f'); play('ppPremio');
    mira(T); ppMiraSinToques(T);
  }
  function abre(T) {
    if (!vigente(T) || !toca(T) || abierta()) return;
    const t = ppAbre(`<h2>${tr('¡Subes de nivel!')}</h2><p class="pp-sub">${tr('Elige tu poder.')}</p>`);
    t.classList.add('pp-horda');
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    for (const clave of PP_MEC_CH.opciones(T.mec)) {
      const p = PODER[clave], b = ppBoton(tr(p.nombre), p.clase, () => elige(T, clave));
      const img = document.createElement('img'); img.src = ppDibujoRuta(p.dibujo); img.alt = '';
      b.prepend(img); col.appendChild(b);
    }
    play('ppPremio');
  }
  // tras cada jugada: si hay un poder por elegir, la ventana sale cuando se han visto los pops
  function mira(T) {
    if (reloj !== null || !toca(T) || T.hecho || T.repite) return;
    reloj = setTimeout(() => { reloj = null; abre(T); }, ESPERA);
  }
  return Object.freeze({ abre, mira, PODER });
})();
