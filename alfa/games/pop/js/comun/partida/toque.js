// Fans of Pop · EL TOQUE: lo que pasa al tocar una burbuja del nivel abierto y lo que hacen los amigos (slimes) en el tablero:
// los combos del equipo, el premio gordo de la Caja de botín, la miel de la Copita y los saltos que revientan burbujas gratis.
// Entrar en un nivel, ganarlo y el camino están en js/comun/partida/partida.js (PP_P); se carga justo después.
'use strict';
// un toque del jugador en la burbuja i del nivel abierto
function ppToque(i) {
  const T = PP_P.T; if (!T || T.hecho || T.parado) return;
  if (PP_PRACTICA.bloquea(T, i)) return;   // en una práctica guiada solo vale la burbuja de la manita
  T.tocado = true;   // desde aquí Lola no habla hasta que acabe el nivel (js/comun/pantallas/lola.js)
  if (T.nim) { ppNimToque(i); if (T.nim.regla !== 'tramo') PP_PRACTICA.tras(T); return; }   // deslizando, la práctica avanza al soltar
  if (ppEscAntesDeToque(T, i)) return;   // la burbuja arcoíris de un compañero nuevo: se abre la ventana de su duelo (js/comun/coleccion/escondidos-juego.js)
  if (ppHabAntesDeToque(T, i)) return;   // Volteo de Pesadilla y la foto para Marcha atrás (js/comun/mundos/habilidades-pesadilla.js)
  if (PP_AYUDA.modo) { ppAplicaAyuda(i); return; }   // martillo o bomba
  if (T.mec) { i = ppMecToque(T, i); if (i === null) return; }   // la tetera, al tocarla, se inclina; después se toca su fila (mecanicas-partida.js)
  const video = typeof PP_VIDEO === 'undefined' ? null : PP_VIDEO, foto = video && video.antes(T), r = ppToca(T, i); if (!r) return;
  if (video) video.toque(T, foto, i, r);   // la mejor jugada del nivel, para su vídeo (js/comun/victoria/video-juego.js, tarea 962)
  if (i < 0) i = T.mec.c;   // el chorro sale de la tetera: de ahí los efectos
  if (r.recien) ppFlota(tr('¡Té listo! Toca la tetera'), null, 'abajo', '#c98a2e');
  ppMarcaDentro(!T.d.practica);   // desde el primer toque, salir a medias cuesta un corazón (en una práctica guiada, no)
  ppLolaToque();
  ppFxToque(T, i, r);
  if (PP_POPS_JUEGO.alReventar(r.pops.length)) ppFlota(tr('¡Estrella de maestría!'), null, 'medio', '#e0a800');   // el pop puesto (js/comun/pops/pops-juego.js)
  ppManitaSigue(T);
  PP_PRACTICA.tras(T);   // en una práctica guiada, la manita va al siguiente paso
  if (r.libre && r.chorro === null && !r.previa) ppFlota(tr('¡Gratis!'), null, 'medio', '#3a8ee6');
  const bueno = !r.previa && r.golpes >= 3;   // un toque que revienta (o resquebraja) 3 o más
  if (T.combo >= 2 && bueno) { ppFxCombo(T.combo, i); ppTutoCombo(T); }
  PP_COMBO.toque(T, bueno);   // monedas, ranking de la semana, misiones y logros de combo (js/comun/combos/combos.js, tarea 396)
  ppTrasToque(T, i, r);
  if (T.hecho) return;
  if (T.combo > 0 && bueno && !T.lo) ppCombosEquipo(T);
  ppPremioGordo(T, r);   // antes de mirar si te has quedado sin toques: un +1 te puede salvar
  ppHabTrasToque(T);   // Buen comienzo y las marcas de más de Lola y la Linterna (js/comun/mundos/habilidades-niveles.js)
  ppMiraSinToques(T);
}
// sin toques: ya no se puede tocar, pero se espera a los amigos que estén saltando (pueden acabarlo ellos); luego se ofrece
// seguir (anuncio o perlas, js/comun/tienda/tienda.js) o rendirse y perder el corazón. Antes, Al rescate da sus toques (una vez por nivel)
function ppMiraSinToques(T) {
  if (T.bolaEspera) T.bolaEspera = T.parado = false;
  if (T.toques < T.limite || T.gratis !== 0) return;
  if (T.mec && (T.mec.pendientes || T.mec.poder || T.mec.suelto)) return;   // antes de perder, el poder de la horda (mundo 56) o el toque suelto del espejo (57)
  if (T.bolas) { T.bolaEspera = T.parado = true; return; }   // con una Bola de nieve en el aire, se decide cuando caiga (bola-nieve.js vuelve a mirar)
  if (ppHabRescata(T) || ppPulsarSalva(T)) return;
  // si mientras tanto el salto de un amigo te da un toque gratis (Horas extra con un combo, tarea 396), se sigue jugando
  T.parado = true; setTimeout(() => { if (!PP_P || PP_P.T !== T || T.hecho) return; if (T.gratis > 0) T.parado = false; else ppSinToquesOSeguir(T); }, 800);
}
// la manita de los primeros niveles pasa a la siguiente de la solución
function ppManitaSigue(T) { if (T.mano && T.mec) { T.pista = ppMecPista(T); return; } if (T.mano) { const s = [...T.sol]; T.pista = s.length ? s[0] : null; } }
// los combos: Horas extra (el siguiente toque gratis) y el Chivatazo de Lola (una de la solución); con la nueva dificultad, solo los dejan listos
function ppCombosEquipo(T) {
  if (ppPulsarActivo(T.d)) { ppPulsarCombo(T); return; }
  const becario = ppFxDe('becario'), lola = ppFxDe('lola');
  if (ppEnEquipo('becario') && T.combo % becario.combo === 0) { T.gratis += becario.gratis; ppFxHabilidad('becario'); PP_ATAQUE_FX.luce('becario'); ppFlota(tr('Siguiente toque gratis'), null, 'abajo', '#3a8ee6'); play('ppPista'); }
  if (ppEnEquipo('lola') && T.combo % lola.combo === 0 && T.pista === null) { ppPista(T); if (T.pista !== null) { PP_FX.pista = 0.6; ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola'); play('ppPista'); } }
}
// tarea 396: el salto de un amigo que revienta 3 o más sube tu combo, con su letrero y lo que da (js/comun/combos/combos.js)
// (devuelve si lo ha subido; `i`, la burbuja donde ha caído, para poner allí el letrero)
function ppComboAmigo(T, r, i = -1) {
  if (!PP_COMBO.amigo(T, r.golpes)) return false;
  if (T.combo >= 2) ppFxCombo(T.combo, i);
  if (!T.hecho) ppCombosEquipo(T);
  return true;
}
// tras el primer x2, lo que explica Lola de los combos (ppComboExplica, js/comun/partida/partida.js)
const ppTutoCombo = T => ppTutorial(ppComboExplica(T.d) ? 'combos' : 'combo');
// el premio gordo de la Caja de botín: un toque de 4 da +1 toque; uno de 5, +1 corazón (si falta alguno y hoy no ha dado ya 3: tarea #236)
// (con estrellas, el corazón desde 4 pops y uno más al día: js/comun/coleccion/coleccion.js, tarea #294). Con la nueva dificultad (js/comun/partida/dificultad.js) ya no da toques
function ppPremioGordo(T, r) {
  const fx = ppFxDe('cofre'), sinToques = true, da = PP_HAB.premio(r.pops.length, PP_CFG.cofrePops, fx.premioAntes, sinToques);
  if (!ppEnEquipo('cofre') || !da || T.lo) return;
  const vida = da === 'vida' && ppCofreDaVida(PP_HAB.extra(fx.premio));
  if (sinToques && !vida) return;   // sin corazón que dar (llenos o tope de hoy), el Cofre armado no se gasta
  if (ppPulsarActivo(T.d) && !ppPulsarPremio('cofre', da)) return;   // con la nueva dificultad, solo si lo tocaste antes
  ppFxHabilidad('cofre'); play('ppPremio');
  PP_ATAQUE_FX.luce('cofre', vida ? 'corazones' : 'toques');   // solo se ve: a los corazones o a los toques (js/comun/ataques/ataques-fx.js)
  if (vida) { SAVE.cofreHoy++; ppSumaVida(1); ppFxCura(1); ppFlota(tr('¡PREMIO DOBLE!'), null, 'abajo', '#ff8a2a'); }
  else { T.limite++; ppFlota(ppTextoMasToque(PP_SLIMES.cofre.nombre), null, 'abajo', '#ff8a2a'); }   // con su motivo (tarea #182)
}
// lo que pasa después de cualquier toque (del jugador o de un amigo): castigos, cargar a los que saltan y acabar el nivel
function ppTrasToque(T, i, r) {
  ppRetosToque(T, r, i);   // los retos del mundo (js/comun/retos/retos-juego.js)
  ppEscTrasToque(T, r);   // la primera acción decide qué pasa con la burbuja arcoíris (js/comun/coleccion/escondidos-juego.js)
  if (r.castigo) {
    for (let k = 0; k < r.castigo; k++) ppPierdeVida();
    play('ppDano'); ppVibra([30, 40, 30]); ppFxDano();
    if (!ppHayCorazon()) { T.hecho = true; PP_TRAMOS_PARTIDA.pierde(T); ppMarcaDentro(false); setTimeout(() => ppSinCorazones(), 500); return; }
  }
  if (r.hecho && PP_PRACTICA.resuelto(T)) return;   // una práctica guiada no se gana: pasa al nivel
  if (r.hecho) { PP_P.salas++; ppMarcaDentro(false); ppFxConfeti(T); setTimeout(() => { if (PP_P && PP_P.T === T) ppFiestaToques(T, ppSalaHecha); }, 520); return; }   // los toques sobrantes, antes de la victoria (victoria/victoria-fiesta.js)
  ppAvisoPocosToques(T, r);   // «¡Quedan 3 toques!» al llegar a pocos (js/comun/partida/marcador.js, tarea 443)
  // los que saltan se cargan con cada pop (también los de otros amigos: hay reacciones en cadena)
  if (T.lo) return;   // en pesadilla los amigos no saltan
  const pulsa = ppPulsarActivo(T.d);
  ppEquipoNivel(T.d).forEach((id, k) => {
    const fx = ppFxNivel(id); if (!fx.salta) return;
    if (pulsa) { ppPulsarCarga(id, r.pops.length, fx); return; }   // nueva dificultad: se llena y queda listo, no salta solo
    const s = PP_SALTOS.suma(PP_P.carga[id], r.pops.length, fx.salta);   // js/comun/partida/saltos-reglas.js
    PP_P.carga[id] = s.carga;
    if (s.salta) ppSaltaSlime(id, k, fx.golpes);
  });
}
// la Copita de Ambrosía vuela a una camaleona y le pega miel: no cambia más de cara en este nivel (T.miel; PP_CAMALEON.tras)
function ppPegaMiel(T, id, k, i) {
  ppFxHabilidad(id); PP_ATAQUE_FX.suena(id); ppFxVuelo(id, k, i, T.n, 0.5);
  setTimeout(() => { if (PP_P && PP_P.T === T) T.miel.add(i); }, 500);
}
// un amigo salta desde su hueco del equipo y revienta gratis burbujas de la solución
function ppSaltaSlime(id, k, golpes) {
  const T = PP_P.T, fx = ppFxDe(id);
  if (fx.mecanica && ppMecAyuda(T, fx)) { T.jugada = null; ppFxHabilidad(id); PP_ATAQUE_FX.suena(id); PP_ATAQUE_FX.luce(id); return; }   // región 6 (mecanicas-partida.js); el vídeo no repite la ayuda: la jugada acaba ahí
  if (fx.bola) return PP_BOLA_NIEVE.suelta(id, k, fx.golpes);   // el Muñeco de Nieve no salta: lanza su Bola de nieve (js/comun/evento/bola-nieve.js)
  // Copito, Medusita y los de la región 2 van antes a las piezas de su tipo que sigan arriba (ppSuyasDe, js/comun/mundos/regiones/aspas.js); los demás, a burbujas de la solución
  const suyas = ppSuyasDe(T.esp, T.up, fx, T.miel, T.mask, T.n).filter(j => !T.mec || PP_MEC.tocable(T.mec, T.up, j));
  if (fx.miel && suyas.length) return ppPegaMiel(T, id, k, suyas[Math.floor(Math.random() * suyas.length)]);
  // con cohetes, los de la solución en su orden (el primero no levanta nada; js/comun/dibujo/cohetes.js); si no, al azar
  const objetivos = suyas.length ? ppDestinosSalto(suyas.sort(() => Math.random() - 0.5), golpes, fx.mismo) : (ppSolEnOrden(T) ? [...T.sol] : [...T.sol].sort(() => Math.random() - 0.5)).slice(0, golpes);
  if (!objetivos.length) return;
  ppFxHabilidad(id); PP_ATAQUE_FX.suena(id);   // el sonido de su ataque (js/comun/ataques/ataques-fx.js; con el flag cerrado, ppSalto)
  let comboSubido = false;   // un salto sube el combo una vez, como un toque tuyo, aunque golpee varias burbujas (tarea 396)
  objetivos.forEach((i, g) => {
    const dur = 0.5 + g * 0.18;
    ppFxVuelo(id, k, i, T.n, dur);
    setTimeout(() => {
      if (!PP_P || PP_P.T !== T || T.hecho) return;
      let j = i; if (!ppSaltoSirve(T, fx, suyas, j)) { const s = [...T.sol]; if (!s.length) return; j = s[0]; }   // si ya no sirve, otra de la solución (aspas.js)
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.mira(T);
      const r = ppToca(T, j, true); if (!r) return;
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.salto(T, j, r, { id, hueco: k, dur });
      ppFxToque(T, j, r); PP_ATAQUE_FX.golpe(T, j, id);
      PP_ESPACIO_DIBUJO.salto(T, j);   // región 4: onda y portal a la vista (tarea 747)
      ppManitaSigue(T);
      if (!comboSubido) comboSubido = ppComboAmigo(T, r, j);
      ppTrasToque(T, j, r);
    }, dur * 1000);
  });
}
