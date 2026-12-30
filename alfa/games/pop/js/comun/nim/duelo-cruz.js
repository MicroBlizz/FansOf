// Fans of Pop · DUELOS NUEVOS (aplicación; tarea 486, ADR 266): la escalera de reglas de los duelos contra la máquina.
// El difícil de cada mundo sigue por filas; el jefe de cada mundo juega fila o columna deslizando por burbujas seguidas
// ('tramo'); el jefe final de región, fila o columna tocando las que quieras ('cruz'). Los jefes van en tableros de hasta 16 burbujas
// para que el rival, la Pista y el Deshacer sigan siendo exactos. El rival ya no falla al azar: ve más o menos jugadas (su `vista`).
// Las estrellas van en una barra que se vacía solo en tu turno, segundos por estrella según las burbujas (ADR 448; los errores no quitan, tarea 798); ganando nunca bajas de 1.
// Las reglas, puras: js/comun/nim/duelo-reglas.js, js/comun/nim/duelo-estrellas.js y js/comun/nim/duelo-escalera.js. Las cifras: js/modos/duelo/ajustes-duelos.js.
// La parte del generador de niveles (regla, tablero y vista de cada duelo) está en js/comun/nim/duelo-nivel.js.
// Con el flag cerrado nada de esto se usa: d.nim no lleva `regla` y nimnivel.js sigue como siempre.
'use strict';
/* ---------- empezar ---------- */
// lo nuevo del estado del duelo (T.nim): la barra de estrellas (en todos, también el de un escondido; tarea 798) y su motor de reglas.
// Sin regla (duelo de un escondido), sin motor: sigue el Nim por filas de nimnivel.js
function ppDcEmpieza(T) {
  const N = T.nim, regla = T.d.nim.regla, cfg = PP_CFG.dueloCruz;
  let burbujas = 0; for (let i = 0; i < T.mask.length; i++) if (T.mask[i] && T.up[i]) burbujas++;
  N.barra = PP_DUELO_ESTRELLAS.crea({ seg: PP_DUELO_ESTRELLAS.segPorEstrella(burbujas, cfg.barra), trozo: cfg.trozo });
  if (!regla) return;
  N.regla = regla; N.vista = T.d.nim.vista; N.motor = PP_DUELO_REGLAS.crea(regla, T.n, T.mask);
  N.inicio = null; N.arrastre = null;
  PP_DM.empieza(T);   // el jefe con manía: su motor (js/comun/nim/duelo-manias-juego.js)
}
// ¿gana quien mueve? Con el motor nuevo si lo hay; si no (flag cerrado, duelo del CEO de la portada), la cuenta del Nim por filas
const ppNimGanaT = T => (T.nim && T.nim.motor ? T.nim.motor.gana(T.up) : ppNimGana(ppFilasDuelo(T)));
/* ---------- tu turno: tocar (filas y cruz) ---------- */
// ¿puede la burbuja i sumarse a lo que llevas reventado este turno? (N.inicio: el tablero al empezar tu turno)
function ppDcPuede(T, i) {
  const N = T.nim;
  return N.motor.encamino(N.inicio || T.up, [...N.esta, i]);
}
const ppDcAvisoRegla = N => (N.dm && N.dm.diagonal ? tr('¡Solo en la misma fila, columna o diagonal!') : N.regla === 'filas' ? tr('¡Solo en la misma fila!') : tr('¡Solo en la misma fila o columna!'));
/* ---------- tu turno: deslizar (tramo) ---------- */
// las celdas en línea recta de a hasta b (misma fila o columna), o null
// (con `diagonal`, también en diagonal: los jefes del Valle Arcoíris)
function ppDcSegmento(n, a, b, diagonal = false) {
  const [ax, ay, bx, by] = [a % n, Math.floor(a / n), b % n, Math.floor(b / n)], diag = diagonal && Math.abs(ax - bx) === Math.abs(ay - by);
  if (ax !== bx && ay !== by && !diag) return null;
  const paso = ax === bx ? n : ay === by ? 1 : (bx - ax) * (by - ay) > 0 ? n + 1 : n - 1, k = Math.abs(b - a) / paso, dir = b >= a ? 1 : -1, s = [];
  for (let j = 0; j <= k; j++) s.push(a + dir * paso * j);
  return s.sort((x, y) => x - y);
}
// el dedo baja en la burbuja i: empieza el tramo
function ppDcArrastraEmpieza(T, i) {
  const N = T.nim;
  if (!(N.dm ? N.motor.encamino(T.up, [i]) : N.motor.legal(T.up, [i]))) return;   // con manía basta con que empiece una jugada (mínimo 2)
  N.arrastre = { desde: i, celdas: [i] }; ppMarcaDentro(!T.d.practica); play('select');
  if (!T.d.practica && !T.jefeGuia) ppLolaToque();   // en la práctica y el jefe tutorial, la frase se quita al soltar una jugada que vale
}
// el dedo pasa por la celda i: el tramo va de la primera a esta si es legal (si no, se queda como estaba)
function ppDcArrastra(T, i) {
  const N = T.nim, a = N && N.arrastre; if (!a || i < 0 || N.turno !== 'yo' || N.fin) return;
  const s = ppDcSegmento(T.n, a.desde, i, !!(N.dm && N.dm.diagonal));
  if (s && s.length !== a.celdas.length && N.motor.legal(T.up, s)) { a.celdas = s; play('select'); }
}
// el dedo se levanta: se revientan las del tramo y le toca al rival
function ppDcSuelta(T) {
  const N = T.nim, a = N && N.arrastre; if (!a) return;
  N.arrastre = null;
  if (N.turno !== 'yo' || N.fin) return;
  if (PP_DM.activo(N)) { PP_DM.juegaYo(T, a.celdas); return; }   // con manía: el motor la mira, la aplica y dice qué pasa (js/comun/nim/duelo-manias-juego.js)
  if (!N.motor.legal(T.up, a.celdas) || !ppDcVale(T, a.celdas)) return;
  if (N.antes === null || N.antes === undefined) N.antes = N.motor.gana(T.up);   // la de la primera jugada del turno (con Turbo no se recalcula; ppNimListo la borra al pasar el turno)
  for (const i of a.celdas) { T.up[i] = 0; T.pops++; N.esta.push(i); }
  ppFxToque(T, a.celdas[0], { pops: a.celdas, grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { ppNimFin(T, false); return; }   // has reventado la última
  ppNimListo();
}
// ¿vale soltar estas? En una práctica guiada, solo las de la manita; en el jefe tutorial, lo que diga primer-jefe.js. Si no, no gasta nada
function ppDcVale(T, celdas) {
  if (!T.d.practica) return PP_PRIMER_JEFE.suelta(T, celdas);
  if (PP_PRACTICA.vale(T, celdas)) return true;
  ppFlota(tr(PP_PRIMER_JEFE_R.AVISO), null, 'medio', '#ff6ec7');
  return false;
}
// el gesto se ha cancelado: el tramo a medias se descarta sin reventar nada
function ppDcCancela(T) { T.nim.arrastre = null; }
/* ---------- el rival ---------- */
// las burbujas que revienta el rival: ve `vista` medias jugadas; con el Despiste del equipo, a veces solo ve la siguiente
function ppDcRivalCeldas(T) {
  const N = T.nim, despiste = Math.random() < ppHabDFallo(0);
  return N.motor.elige(T.up, despiste ? 1 : N.vista, Math.random);
}
/* ---------- la barra de estrellas ---------- */
// corre solo en tu turno: parada en el del rival, con la cortinilla, la pausa, una ventana o Lola hablando (lo llama el bucle, js/principal.js)
function ppDcReloj(T, dt) {
  const N = T && T.nim; if (!N || !N.barra || N.fin || N.turno !== 'yo' || N.previa) return;
  if (PP_PANT.pausa || !$pp('#pp-modal').hidden || ppCortActiva() || PP_LOLA.actual) return;
  if (ppDcHabilidadPara(N)) return;
  N.barra = PP_DUELO_ESTRELLAS.avanza(N.barra, dt);
}
// ¿la para una habilidad este turno? La Pausa de la Consolita (js/comun/nim/habilidades-duelo-r3.js) o el Escudo del Conejo Muralla en tu primer
// turno (js/comun/nim/habilidades-duelo.js; la primera vez lo dice)
function ppDcHabilidadPara(N) {
  if (PP_HAB_D3.pausada(N)) return true;
  if (!PP_HAB_D2.escudoCubre(N)) return false;
  PP_HAB_D2.escudoEstrena(N);
  return true;
}
// ¿se ve PARADA en la barra? En el turno del rival y cuando la para una habilidad (sin efectos: solo para pintar)
const ppDcParada = N => !N.fin && (N.turno !== 'yo' || PP_HAB_D3.pausada(N) || PP_HAB_D2.escudoCubre(N));
function ppDcError(N) { if (N.barra) N.barra = PP_DUELO_ESTRELLAS.error(N.barra); }
/* ---------- ayudas ---------- */
// Pista con el motor: la jugada que gana desde aquí (o, a mitad de turno, lo que falta de ella). Devuelve las celdas, [] si ya está, o null
function ppDcPistaCeldas(T) {
  const N = T.nim;
  if (!N.esta.length) return N.motor.ganadora(T.up);
  return N.motor.ganadoraCon(N.inicio, N.esta);
}
// Deshacer tras perder: la última foto tuya desde la que aún se gana
function ppDcVuelta(T) {
  const fotos = T.nim.fotos || [];
  for (let k = fotos.length - 1; k >= 0; k--) if (T.nim.dm ? PP_DM.ganaFoto(T.nim, fotos[k]) : T.nim.motor.gana(fotos[k].up)) return k;   // con manía, con lo que guardaba su motor
  return fotos.length - 1;
}
// Lola marca con aros la jugada que gana desde aquí y lo dice (sin cobrar); false si no hay ninguna
function ppDcMarcaGanadora(T) {
  const N = T.nim, j = N.motor.ganadora(T.up);
  if (!j) return false;
  ppDcLolaMarca(N, j, N.regla === 'tramo' ? tr('Lola: «Desliza por estas»') : tr('Lola: «Haz pop en estas»'));
  return true;
}
function ppDcLolaMarca(N, celdas, frase) {
  N.pistaNim = celdas; ppNimPistaLuce(N); play('ppPista');
  ppFlota(frase, null, 'medio', '#3a8ee6');
}
// la Pista (cobra solo si dice algo útil): la jugada entera, lo que falta de ella, que ya está, o que así ya no se gana
function ppDcPista(T) {
  const N = T.nim, celdas = ppDcPistaCeldas(T);
  if (!celdas) {
    ppFlota(N.esta.length ? tr('Lola: «Con estas ya no se puede ganar. Prueba Deshacer.»') : tr('Lola: «Ahora no hay jugada segura… ¡a ver si se equivoca!»'), null, 'medio', '#ff8a2a');
    return;
  }
  if (!ppPagaPista(N)) return;
  if (!celdas.length) ppDcLolaMarca(N, [], tr('Lola: «¡Así está perfecto! Pulsa ¡LISTO!»'));
  else if (N.esta.length) ppDcLolaMarca(N, celdas, tr('Lola: «Haz pop en estas también»'));
  else ppDcMarcaGanadora(T);
  PP_PRACTICA.pulsado(T);   // en la práctica de la pista, al siguiente paso
  ppBarraAyudas();
}
