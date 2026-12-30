// Fans of Pop · EL PRIMER JEFE ES EL TUTORIAL DEL DUELO, en el juego (aplicación; tarea 1046 del tablero). Las reglas, en
// js/comun/nim/primer-jefe-reglas.js. El nivel guiado es el jefe de verdad (tablero, rival, premio y estrellas), marcado con d.guiado al entrar:
// así dura hasta que se sale de él aunque al ganarlo ya tenga récord. Con d.guiado no actúa ningún compañero, no hay ayudas y perder o salir
// no cuesta corazón ni racha. La manita, las frases y el bloqueo del primer intento (SAVE.tuto.jefeGuiado) se apagan con los consejos.
// · es(d) · marca(d) · empieza(T) · tutoriales(T) · turno(T) · suelta(T, celdas) · pinta(c, T, g, t) · mano(c, g, celdas, t) · derrota(T)
'use strict';
const PP_PRIMER_JEFE = (() => {
  const R = PP_PRIMER_JEFE_R;
  const es = d => !!d && (d.guiado || R.esGuiado(d, SAVE.mejor));
  const marca = d => (es(d) ? Object.assign({}, d, { guiado: true }) : d);
  function empieza(T) { if (T.d.guiado) T.jefeGuia = { primero: !SAVE.tuto.jefeGuiado, dicho: 0, clave: '', celdas: null }; }
  // el número de tu turno: una foto por cada turno tuyo (js/comun/tienda/potenciadores.js, ppNimFoto)
  const numero = T => (T.nim.fotos || []).length;
  // ¿se guía este turno? Con los consejos apagados, nunca
  const activa = T => !!T.jefeGuia && !SAVE.sinConsejos && !!T.nim && !T.nim.fin && T.nim.turno === 'yo' && R.guiaEn(numero(T));
  function celdas(T) {
    const G = T.jefeGuia, clave = T.up.join('');
    if (G.clave !== clave) { G.clave = clave; G.celdas = R.jugada(T.nim.motor, T.up); }
    return G.celdas;
  }
  // la frase de este turno: se queda hasta que sueltas tu jugada (toque), y la barra de estrellas espera con ella
  function turno(T) {
    const G = T.jefeGuia;
    if (!G || SAVE.sinConsejos || T.nim.fin || T.nim.turno !== 'yo') return;
    const hechos = numero(T), n = R.guiaEn(hechos) && !celdas(T) ? R.TURNOS + 1 : hechos;   // sin jugada que gane no hay burbujas marcadas: la frase de jugar solo
    const t = R.frase(n);
    if (!t || G.dicho >= n) return;
    G.dicho = n;
    PP_LOLA.cola.push({ t: tr(t), ya: true, toque: true });
    if (!PP_LOLA.actual && !ppCortActiva()) ppLolaSiguiente();
  }
  // en lugar de los consejos de siempre del nivel: su regla y el de «jefe» quedan sabidos; la barra y las ayudas esperan al jefe siguiente
  function tutoriales(T) {
    if (SAVE.sinConsejos) { ppTutorial('dueloTramo'); ppTutorial('jefe'); return; }   // apuntados como páginas nuevas de la agenda
    SAVE.tuto.dueloTramo = SAVE.tuto.jefe = true; ppGuarda();
    turno(T);
  }
  // al soltar el dedo: false si no vale (primer intento y no es la enseñada): no gasta nada
  function suelta(T, elegidas) {
    if (!T.jefeGuia) return true;
    if (activa(T)) {
      if (!R.vale(celdas(T), elegidas, T.jefeGuia.primero)) { ppFlota(tr(R.AVISO), null, 'medio', '#ff6ec7'); return false; }
      if (!SAVE.tuto.jefeGuiado) { SAVE.tuto.jefeGuiado = true; ppGuarda(); }
    }
    ppLolaToque();
    return true;
  }
  // la manita que desliza de la primera a la última burbuja, en bucle; con una sola, la toca
  function mano(c, g, lista, t) {
    if (lista.length === 1) { const [x, y] = ppCentro(g, lista[0]); ppMano(c, x, y, t); return; }
    const [x, y] = R.punto(lista.map(i => ppCentro(g, i)), t);
    ppMano(c, x, y, 0);   // sin el vaivén de arriba abajo: se desliza
  }
  // las burbujas de la jugada, con aros como los de la pista de Lola, y la manita encima (lo llama ppPintaTablero)
  function pinta(c, T, g, t) {
    if (!activa(T) || ppCortActiva()) return;
    const lista = celdas(T); if (!lista) return;
    c.save(); c.lineWidth = 6; c.strokeStyle = '#3a8ee6'; c.globalAlpha = 0.55 + Math.sin(t * 7) * 0.35;
    for (const i of lista) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * (0.46 + Math.sin(t * 7) * 0.03), 0, Math.PI * 2); c.stroke(); }
    c.restore();
    if (!T.nim.arrastre) mano(c, g, lista, t);   // con el dedo puesto, se aparta
  }
  // perdido el guiado: se dice que no cuesta nada y se repite, sin vender Deshacer (lo llama ppNimVentanaDerrota)
  function derrota(T) {
    const t = ppAbre(`<h2>${tr('¡{n} te ha ganado!', { n: tr(ppSlimeDe(T.nim.rival).nombre) })}</h2><p class="pp-sub">${tr('Te ha tocado la última burbuja.')} ${tr('Aquí no pierdes corazones.')}</p>`);
    t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
    ppBotonSaltarJefe(t, T.d);
    t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-azul', ppAlCamino));
  }
  return Object.freeze({ es, marca, empieza, tutoriales, turno, suelta, mano, pinta, derrota });
})();
