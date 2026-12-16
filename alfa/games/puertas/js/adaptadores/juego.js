// Puertas Giratorias · adaptador · JUEGO: el bucle de la partida. Crea la partida, la hace avanzar con el reloj de la pantalla,
// escucha los mandos (los tres botones, y en el ordenador A o ←, D o → y espacio o W), reparte cada evento a la escena, al sonido y
// al marcador, saca la foto de la mejor patada un momento después del golpe (con el pateado ya en el aire) y, al acabar, guarda el
// récord y enseña el periódico.
'use strict';
PG.creaJuego = ({ raiz, escena, pantallas, almacen, reglas }) => {
  const TECLAS = { a: 'abrir', arrowleft: 'abrir', d: 'bloquear', arrowright: 'bloquear', ' ': 'patada', w: 'patada', arrowup: 'patada' };
  let partida = null, anterior = 0, reloj = 0, mejorFoto = null, fotoPendiente = 0, datos = almacen.carga();

  // en la primera partida, el botón que toca se ilumina durante la primera institución (enseñar jugando, sin texto)
  function pista() {
    if (datos.partidas > 0 || partida.estado.faseIdx > 0) return null;
    const v = partida.estado.visitantes.filter(x => x.estado === 'espera' || (x.estado === 'anda' && x.z >= reglas.zDecision)).sort((a, b) => b.z - a.z)[0];
    return v ? (v.jeta ? 'patada' : 'abrir') : null;
  }
  function reparte(eventos) {
    for (const e of eventos) {
      escena.efecto(e); PG.sonido.toca(e.tipo, e);
      if (e.tipo === 'fase') pantallas.anunciaFase(partida, e.fase);
      if (e.tipo === 'patada' && e.mejor) fotoPendiente = 0.45;   // la foto, con la bota ya bajada y el pateado en el aire
      if (e.tipo === 'fin') setTimeout(acaba, 900);
    }
  }
  function actua(nombre) { if (partida && !partida.estado.terminada) reparte(partida.accion(nombre)); }

  function fotograma(ahora) {
    if (!partida) return;
    const dt = Math.min(0.05, (ahora - anterior) / 1000 || 0);
    anterior = ahora; reloj += dt;
    reparte(partida.paso(dt));
    escena.pinta(partida, reloj, dt);
    if (fotoPendiente > 0 && (fotoPendiente -= dt) <= 0) mejorFoto = escena.foto();
    pantallas.pintaHud(partida, reglas, pista());
    requestAnimationFrame(fotograma);
  }
  function empieza() {
    partida = PG.creaPartida({ reglas, instituciones: PG.INSTITUCIONES, azar: Math.random });
    mejorFoto = null; fotoPendiente = 0; reloj = 0; anterior = performance.now();
    pantallas.empiezaHud(partida); escena.ajusta(); pantallas.anunciaFase(partida, 0);
    requestAnimationFrame(fotograma);
  }
  function acaba() {
    const s = partida.estado, nuevoRecord = s.puntos > (datos.record || 0);
    datos = { record: Math.max(s.puntos, datos.record || 0), partidas: (datos.partidas || 0) + 1 };
    almacen.guarda(datos);
    const resumen = { puntos: s.puntos, motivo: s.motivo, nuevoRecord, stats: s.stats, mejorPatada: s.mejorPatada, foto: mejorFoto };
    partida = null;
    const listo = s.mejorPatada ? PG.compartir.prepara(mejorFoto, { puntos: s.mejorPatada.puntos, derribados: s.mejorPatada.derribados, rango: PG.rangoDe(s.puntos).nombre, colores: PG.fraseColores(s.stats.colores) }, AJUSTES.web) : null;
    let preparado = null;
    if (listo) listo.then(p => { preparado = p; });
    pantallas.fin(resumen, { otra: empieza, compartir: () => { if (preparado) PG.compartir.comparte(preparado); } });
  }

  for (const b of raiz.querySelectorAll('[data-accion]')) b.addEventListener('pointerdown', ev => { ev.preventDefault(); actua(b.dataset.accion); });
  window.addEventListener('keydown', ev => { const a = TECLAS[ev.key.toLowerCase()]; if (a && partida) { ev.preventDefault(); actua(a); } });
  window.addEventListener('resize', () => escena.ajusta());

  return {
    inicio() { pantallas.inicio(datos.record, empieza); },
    get enPartida() { return !!partida; },
    get partida() { return partida; },
  };
};
